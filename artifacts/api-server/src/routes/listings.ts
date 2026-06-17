import { Router } from "express";
import { db } from "@workspace/db";
import { listingsTable } from "@workspace/db";
import { eq, and, gte, lte, ilike, or, sql } from "drizzle-orm";
import {
  GetListingsQueryParams,
  CreateListingBody,
  UpdateListingBody,
  UpdateListingParams,
  DeleteListingParams,
  GetListingParams,
  ImportListingsBody,
} from "@workspace/api-zod";

const router = Router();

router.get("/listings/stats", async (req, res) => {
  try {
    const all = await db.select().from(listingsTable);
    const byEmirate: Record<string, number> = {};
    const byType: Record<string, number> = {};

    for (const l of all) {
      byEmirate[l.emirate] = (byEmirate[l.emirate] || 0) + 1;
      byType[l.type] = (byType[l.type] || 0) + 1;
    }

    res.json({
      total: all.length,
      forSale: all.filter((l) => l.listingType === "sale").length,
      forRent: all.filter((l) => l.listingType === "rent").length,
      available: all.filter((l) => l.status === "available").length,
      sold: all.filter((l) => l.status === "sold").length,
      rented: all.filter((l) => l.status === "rented").length,
      underOffer: all.filter((l) => l.status === "under_offer").length,
      byEmirate,
      byType,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get stats");
    res.status(500).json({ error: "Failed to get stats" });
  }
});

router.get("/listings/export", async (req, res) => {
  try {
    const rows = await db.select().from(listingsTable).orderBy(listingsTable.createdAt);
    res.json(rows.map(serializeListing));
  } catch (err) {
    req.log.error({ err }, "Failed to export listings");
    res.status(500).json({ error: "Failed to export" });
  }
});

router.get("/listings", async (req, res) => {
  try {
    const parsed = GetListingsQueryParams.safeParse(req.query);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid query params" });
      return;
    }
    const { emirate, type, listingType, status, minPrice, maxPrice, bedrooms, search } = parsed.data;

    const conditions = [];
    if (emirate) conditions.push(eq(listingsTable.emirate, emirate));
    if (type) conditions.push(eq(listingsTable.type, type));
    if (listingType) conditions.push(eq(listingsTable.listingType, listingType));
    if (status) conditions.push(eq(listingsTable.status, status));
    if (minPrice !== undefined) conditions.push(gte(sql`${listingsTable.price}::numeric`, minPrice));
    if (maxPrice !== undefined) conditions.push(lte(sql`${listingsTable.price}::numeric`, maxPrice));
    if (bedrooms !== undefined) conditions.push(eq(listingsTable.bedrooms, bedrooms));
    if (search) {
      conditions.push(
        or(
          ilike(listingsTable.title, `%${search}%`),
          ilike(listingsTable.community, `%${search}%`),
          ilike(listingsTable.agentName, `%${search}%`),
          ilike(listingsTable.address, `%${search}%`)
        )!
      );
    }

    const rows =
      conditions.length > 0
        ? await db.select().from(listingsTable).where(and(...conditions)).orderBy(listingsTable.createdAt)
        : await db.select().from(listingsTable).orderBy(listingsTable.createdAt);

    res.json(rows.map(serializeListing));
  } catch (err) {
    req.log.error({ err }, "Failed to get listings");
    res.status(500).json({ error: "Failed to get listings" });
  }
});

router.post("/listings/import", async (req, res) => {
  try {
    const parsed = ImportListingsBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid payload" });
      return;
    }

    let imported = 0;
    let failed = 0;
    const errors: string[] = [];

    for (let i = 0; i < parsed.data.listings.length; i++) {
      const item = parsed.data.listings[i];
      try {
        await db.insert(listingsTable).values({
          title: item.title,
          description: item.description || null,
          type: item.type,
          listingType: item.listingType,
          status: item.status || "available",
          price: String(item.price),
          size: String(item.size),
          bedrooms: item.bedrooms,
          bathrooms: item.bathrooms,
          emirate: item.emirate,
          community: item.community,
          address: item.address || null,
          agentName: item.agentName,
          agentPhone: item.agentPhone || null,
          agentEmail: item.agentEmail || null,
          imageUrl: item.imageUrl || null,
          features: item.features || null,
        });
        imported++;
      } catch (err) {
        failed++;
        errors.push(`Row ${i + 1}: ${err instanceof Error ? err.message : "Unknown error"}`);
      }
    }

    res.json({ imported, failed, errors });
  } catch (err) {
    req.log.error({ err }, "Failed to import listings");
    res.status(500).json({ error: "Failed to import" });
  }
});

router.post("/listings", async (req, res) => {
  try {
    const parsed = CreateListingBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid body", details: parsed.error });
      return;
    }
    const data = parsed.data;
    const [row] = await db
      .insert(listingsTable)
      .values({
        title: data.title,
        description: data.description || null,
        type: data.type,
        listingType: data.listingType,
        status: data.status || "available",
        price: String(data.price),
        size: String(data.size),
        bedrooms: data.bedrooms,
        bathrooms: data.bathrooms,
        emirate: data.emirate,
        community: data.community,
        address: data.address || null,
        agentName: data.agentName,
        agentPhone: data.agentPhone || null,
        agentEmail: data.agentEmail || null,
        imageUrl: data.imageUrl || null,
        features: data.features || null,
      })
      .returning();
    res.status(201).json(serializeListing(row));
  } catch (err) {
    req.log.error({ err }, "Failed to create listing");
    res.status(500).json({ error: "Failed to create listing" });
  }
});

router.get("/listings/:id", async (req, res) => {
  try {
    const parsed = GetListingParams.safeParse({ id: Number(req.params.id) });
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid id" });
      return;
    }
    const [row] = await db.select().from(listingsTable).where(eq(listingsTable.id, parsed.data.id));
    if (!row) {
      res.status(404).json({ error: "Listing not found" });
      return;
    }
    res.json(serializeListing(row));
  } catch (err) {
    req.log.error({ err }, "Failed to get listing");
    res.status(500).json({ error: "Failed to get listing" });
  }
});

router.patch("/listings/:id", async (req, res) => {
  try {
    const paramsParsed = UpdateListingParams.safeParse({ id: Number(req.params.id) });
    if (!paramsParsed.success) {
      res.status(400).json({ error: "Invalid id" });
      return;
    }

    const bodyParsed = UpdateListingBody.safeParse(req.body);
    if (!bodyParsed.success) {
      res.status(400).json({ error: "Invalid body" });
      return;
    }

    const data = bodyParsed.data;
    const updateData: Record<string, unknown> = { updatedAt: new Date() };
    if (data.title !== undefined) updateData.title = data.title;
    if (data.description !== undefined) updateData.description = data.description;
    if (data.type !== undefined) updateData.type = data.type;
    if (data.listingType !== undefined) updateData.listingType = data.listingType;
    if (data.status !== undefined) updateData.status = data.status;
    if (data.price !== undefined) updateData.price = String(data.price);
    if (data.size !== undefined) updateData.size = String(data.size);
    if (data.bedrooms !== undefined) updateData.bedrooms = data.bedrooms;
    if (data.bathrooms !== undefined) updateData.bathrooms = data.bathrooms;
    if (data.emirate !== undefined) updateData.emirate = data.emirate;
    if (data.community !== undefined) updateData.community = data.community;
    if (data.address !== undefined) updateData.address = data.address;
    if (data.agentName !== undefined) updateData.agentName = data.agentName;
    if (data.agentPhone !== undefined) updateData.agentPhone = data.agentPhone;
    if (data.agentEmail !== undefined) updateData.agentEmail = data.agentEmail;
    if (data.imageUrl !== undefined) updateData.imageUrl = data.imageUrl;
    if (data.features !== undefined) updateData.features = data.features;

    const [row] = await db
      .update(listingsTable)
      .set(updateData)
      .where(eq(listingsTable.id, paramsParsed.data.id))
      .returning();

    if (!row) {
      res.status(404).json({ error: "Listing not found" });
      return;
    }
    res.json(serializeListing(row));
  } catch (err) {
    req.log.error({ err }, "Failed to update listing");
    res.status(500).json({ error: "Failed to update listing" });
  }
});

router.delete("/listings/:id", async (req, res) => {
  try {
    const parsed = DeleteListingParams.safeParse({ id: Number(req.params.id) });
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid id" });
      return;
    }
    await db.delete(listingsTable).where(eq(listingsTable.id, parsed.data.id));
    res.json({ success: true });
  } catch (err) {
    req.log.error({ err }, "Failed to delete listing" );
    res.status(500).json({ error: "Failed to delete listing" });
  }
});

function serializeListing(row: typeof listingsTable.$inferSelect) {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    type: row.type,
    listingType: row.listingType,
    status: row.status,
    price: Number(row.price),
    size: Number(row.size),
    bedrooms: row.bedrooms,
    bathrooms: row.bathrooms,
    emirate: row.emirate,
    community: row.community,
    address: row.address,
    agentName: row.agentName,
    agentPhone: row.agentPhone,
    agentEmail: row.agentEmail,
    imageUrl: row.imageUrl,
    features: row.features,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export default router;
