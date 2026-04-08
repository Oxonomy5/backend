const express = require("express");
const router = express.Router();
const { getDB } = require("../db");
const { ObjectId } = require("mongodb");



router.get("/", async (req, res) => {
  try {
    const { category, country, name, motivation, yearFrom, yearTo } = req.query;
    const filter = {};

    // Kategoria
    if (category) filter["prizes.category"] = category;

    // Kraj (case-insensitive)
    if (country) filter["bornCountry"] = { $regex: country, $options: "i" };

    // Imię i nazwisko
    if (name) {
      const regex = new RegExp(name, "i");
      filter["$or"] = [
        { firstname: regex },
        { surname: regex }
      ];
    }

    // Motywacja nagrody
    if (motivation) {
      const regexMot = new RegExp(motivation, "i");
      filter["prizes.motivation"] = { $regex: regexMot };
    }

    // Zakres lat nagród
    if (yearFrom || yearTo) {
      const yearFilter = {};
      if (yearFrom) yearFilter.$gte = yearFrom.toString();
      if (yearTo) yearFilter.$lte = yearTo.toString();
      filter["prizes"] = { $elemMatch: { year: yearFilter } };
    }

    const db = getDB();
    const laureates = await db.collection("laureates").find(filter).toArray();
    res.json(laureates);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Błąd serwera" });
  }
});

// STATYSTYKI

// Liczba laureatów wg kategorii
router.get("/stats/categories", async (req, res) => {
  try {
    const db = getDB();
    const stats = await db.collection("laureates").aggregate([
      { $unwind: "$prizes" },
      { $group: { _id: "$prizes.category", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]).toArray();
    res.json(stats);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Błąd serwera" });
  }
});

// Top 10 krajów wg liczby laureatów
router.get("/stats/countries", async (req, res) => {
  try {
    const db = getDB();
    const stats = await db.collection("laureates").aggregate([
      { $group: { _id: "$bornCountry", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]).toArray();
    res.json(stats);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Błąd serwera" });
  }
});

// Liczba nagród wg roku
router.get("/stats/years", async (req, res) => {
  try {
    const db = getDB();
    const stats = await db.collection("laureates").aggregate([
      { $unwind: "$prizes" },
      { $group: { _id: "$prizes.year", count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]).toArray();
    res.json(stats);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Błąd serwera" });
  }
});
// =======================
// GET /api/laureates/countries
// =======================
router.get("/countries", async (req, res) => {
  try {
    const db = getDB();

    const stats = await db.collection("laureates").aggregate([
      { $unwind: "$prizes" },
      {
        $group: {
          _id: "$bornCountry",
          count: { $sum: 1 },
          laureates: {
            $push: {
              firstname: "$firstname",
              surname: "$surname",
              year: "$prizes.year",
              category: "$prizes.category"
            }
          },
          categories: { $push: "$prizes.category" }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 100 }
    ]).toArray();

    // ✅ POPRAWKA — OBIEKT zamiast tablicy
    const coords = {
      "USA": { lat: 37.0, lng: -95.0, code: "us" },
      "United Kingdom": { lat: 55.0, lng: -3.0, code: "gb" },
      "Germany": { lat: 51.0, lng: 10.0, code: "de" },
      "France": { lat: 46.0, lng: 2.0, code: "fr" },
      "Sweden": { lat: 60.0, lng: 18.0, code: "se" },
      "Switzerland": { lat: 47.0, lng: 8.0, code: "ch" },
      "Netherlands": { lat: 52.5, lng: 5.75, code: "nl" },
      "Italy": { lat: 42.0, lng: 12.0, code: "it" },
      "Canada": { lat: 60.0, lng: -95.0, code: "ca" },
      "Japan": { lat: 36.0, lng: 138.0, code: "jp" },
      "Russia": { lat: 60.0, lng: 90.0, code: "ru" },
      "Poland": { lat: 52.0, lng: 19.0, code: "pl" },
      "Austria": { lat: 47.5, lng: 14.5, code: "at" },
      "Denmark": { lat: 56.0, lng: 10.0, code: "dk" },
      "Norway": { lat: 61.0, lng: 8.0, code: "no" },
      "Spain": { lat: 40.0, lng: -4.0, code: "es" },
      "Belgium": { lat: 50.5, lng: 4.0, code: "be" },
      "Ireland": { lat: 53.0, lng: -8.0, code: "ie" },
      "Israel": { lat: 31.5, lng: 34.75, code: "il" },
      "India": { lat: 20.0, lng: 77.0, code: "in" },
      "China": { lat: 35.0, lng: 103.0, code: "cn" },
      "Australia": { lat: -25.0, lng: 133.0, code: "au" },
      "New Zealand": { lat: -41.0, lng: 174.0, code: "nz" },
      "South Africa": { lat: -30.0, lng: 25.0, code: "za" },
      "Argentina": { lat: -34.0, lng: -64.0, code: "ar" },
      "Brazil": { lat: -10.0, lng: -55.0, code: "br" },
      "Mexico": { lat: 23.0, lng: -102.0, code: "mx" },
      "Turkey": { lat: 39.0, lng: 35.0, code: "tr" },
      "Greece": { lat: 39.0, lng: 22.0, code: "gr" },
      "Hungary": { lat: 47.0, lng: 19.0, code: "hu" },
      "Czech Republic": { lat: 49.8, lng: 15.5, code: "cz" },
      "Finland": { lat: 64.0, lng: 26.0, code: "fi" },
      "Portugal": { lat: 39.5, lng: -8.0, code: "pt" },
      "Romania": { lat: 46.0, lng: 25.0, code: "ro" },
      "Ukraine": { lat: 49.0, lng: 32.0, code: "ua" },
      "Belarus": { lat: 53.0, lng: 28.0, code: "by" },
      "Lithuania": { lat: 55.0, lng: 24.0, code: "lt" },
      "Latvia": { lat: 57.0, lng: 25.0, code: "lv" },
      "Estonia": { lat: 59.0, lng: 26.0, code: "ee" },
      "Iceland": { lat: 65.0, lng: -18.0, code: "is" },
      "Luxembourg": { lat: 49.8, lng: 6.1, code: "lu" }
    };

    const formatted = stats
      .map(c => {
        if (!c._id || !coords[c._id]) return null;

        const categoryCount = {};

        c.categories.forEach(cat => {
          categoryCount[cat] = (categoryCount[cat] || 0) + 1;
        });

        const topCategory = Object.keys(categoryCount).sort(
          (a, b) => categoryCount[b] - categoryCount[a]
        )[0];

        return {
          name: c._id,
          count: c.count,
          topCategory,
          laureates: c.laureates.slice(0, 10),

          lat: coords[c._id].lat,
          lng: coords[c._id].lng,
          code: coords[c._id].code
        };
      })
      .filter(Boolean);

    res.json(formatted);

  } catch (err) {
    console.error("countries error:", err);
    res.status(500).json({ error: "Błąd serwera" });
  }
});


// GET /api/laureates/filterByYears?yearFrom=1901&yearTo=2023
// Poprawiony endpoint filtrowania od-do lat
router.get("/filterByYears", async (req, res) => {
  try {
    const { yearFrom, yearTo } = req.query;
    const filter = {};

    if (yearFrom || yearTo) {
      const yearFilter = {};
      if (yearFrom) yearFilter.$gte = yearFrom.toString();
      if (yearTo) yearFilter.$lte = yearTo.toString();
      filter["prizes"] = { $elemMatch: { year: yearFilter } };
    }

    const db = getDB();
    const laureates = await db.collection("laureates").find(filter).toArray();
    res.json(laureates);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Błąd serwera" });
  }
});

module.exports = router;