
/**
 * SIT725 – 5.3D Validation Tests
 */

const BASE_URL = process.env.BASE_URL || "http://localhost:3000";
const API_BASE = "/api/books";

// =============================
// INTERNAL STATE (DO NOT MODIFY)
// =============================

const results = [];

const coverageTracker = {
  CREATE_FAIL: 0,
  UPDATE_FAIL: 0,
  TYPE: 0,
  REQUIRED: 0,
  BOUNDARY: 0,
  LENGTH: 0,
  TEMPORAL: 0,
  UNKNOWN_CREATE: 0,
  UNKNOWN_UPDATE: 0,
  IMMUTABLE: 0,
};

// =============================
// OUTPUTS FORMAT (DO NOT MODIFY)
// =============================

function logHeader(uniqueId) {
  console.log("SIT725_VALIDATION_TESTS");
  console.log(`BASE_URL=${BASE_URL}`);
  console.log(`API_BASE=${API_BASE}`);
  console.log(`INFO|Generated uniqueId=${uniqueId}`);
}

function logResult(r) {
  console.log(
    `TEST|${r.id}|${r.name}|${r.method}|${r.path}|expected=${r.expected}|actual=${r.actual}|pass=${r.pass ? "Y" : "N"}`
  );
}

function logSummary() {
  const failed = results.filter(r => !r.pass).length;
  console.log(
    `SUMMARY|pass=${failed === 0 ? "Y" : "N"}|failed=${failed}|total=${results.length}`
  );
  return failed === 0;
}

function logCoverage() {
  console.log(
    `COVERAGE|CREATE_FAIL=${coverageTracker.CREATE_FAIL}` +
    `|UPDATE_FAIL=${coverageTracker.UPDATE_FAIL}` +
    `|TYPE=${coverageTracker.TYPE}` +
    `|REQUIRED=${coverageTracker.REQUIRED}` +
    `|BOUNDARY=${coverageTracker.BOUNDARY}` +
    `|LENGTH=${coverageTracker.LENGTH}` +
    `|TEMPORAL=${coverageTracker.TEMPORAL}` +
    `|UNKNOWN_CREATE=${coverageTracker.UNKNOWN_CREATE}` +
    `|UNKNOWN_UPDATE=${coverageTracker.UNKNOWN_UPDATE}` +
    `|IMMUTABLE=${coverageTracker.IMMUTABLE}`
  );
}

// =============================
// HTTP HELPER
// =============================

async function http(method, path, body) {
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });

  const text = await res.text();
  return { status: res.status, text };
}

// =============================
// TEST REGISTRATION FUNCTION
// =============================

async function test({ id, name, method, path, expected, body, tags }) {

  const { status } = await http(method, path, body);
  const pass = status === expected;

  const result = { id, name, method, path, expected, actual: status, pass };
  results.push(result);
  logResult(result);

  const safeTags = Array.isArray(tags) ? tags : [];

  safeTags.forEach(tag => {
    if (Object.prototype.hasOwnProperty.call(coverageTracker, tag)) {
      coverageTracker[tag]++;
    }
  });
}

// =============================
// VALID BOOK HELPERS
// =============================

function makeValidBook(id) {
  return {
    id,
    title: "Valid Title",
    author: "Valid Author",
    year: 2020,
    genre: "Other",
    summary: "Valid summary text that satisfies your rules.",
    price: "9.99"
  };
}

function makeValidUpdate() {
  return {
    title: "Updated Title",
    author: "Updated Author",
    year: 2021,
    genre: "Other",
    summary: "Updated summary text.",
    price: "10.50"
  };
}

// =============================
// REQUIRED BASE TESTS (T01–T05)
// =============================

async function run() {

  const uniqueId = `b${Date.now()}`;
  logHeader(uniqueId);

  const createPath = API_BASE;
  const updatePath = (id) => `${API_BASE}/${id}`;

  // T01 Valid CREATE
  await test({
    id: "T01",
    name: "Valid create",
    method: "POST",
    path: createPath,
    expected: 201,
    body: makeValidBook(uniqueId),
    tags: []
  });

  // T02 Duplicate ID
  await test({
    id: "T02",
    name: "Duplicate ID",
    method: "POST",
    path: createPath,
    expected: 409,
    body: makeValidBook(uniqueId),
    tags: ["CREATE_FAIL"]
  });

  // T03 Immutable ID
  await test({
    id: "T03",
    name: "Immutable ID on update",
    method: "PUT",
    path: updatePath(uniqueId),
    expected: 400,
    body: { ...makeValidUpdate(), id: "b999" },
    tags: ["UPDATE_FAIL", "IMMUTABLE"]
  });

  // T04 Unknown field CREATE
  await test({
    id: "T04",
    name: "Unknown field CREATE",
    method: "POST",
    path: createPath,
    expected: 400,
    body: { ...makeValidBook(`b${Date.now()+1}`), hack: true },
    tags: ["CREATE_FAIL", "UNKNOWN_CREATE"]
  });

  // T05 Unknown field UPDATE
  await test({
    id: "T05",
    name: "Unknown field UPDATE",
    method: "PUT",
    path: updatePath(uniqueId),
    expected: 400,
    body: { ...makeValidUpdate(), hack: true },
    tags: ["UPDATE_FAIL", "UNKNOWN_UPDATE"]
  });

  // =============================
  // REQUIRED FIELD TESTS
  // =============================

  const requiredFields = [
    "id", "title", "author", "year",
    "genre", "summary", "price"
  ];

  let counter = 10;

  for (const field of requiredFields) {
    const body = makeValidBook(`req${Date.now()}${counter++}`);
    delete body[field];

    await test({
      id: `T${counter}`,
      name: `Missing required field: ${field}`,
      method: "POST",
      path: createPath,
      expected: 400,
      body,
      tags: ["CREATE_FAIL", "REQUIRED"]
    });
  }

  // =============================
  // TYPE VALIDATION TESTS
  // =============================

  const typeCases = [
    ["title", 123],
    ["author", true],
    ["year", "2020"],
    ["genre", 123],
    ["summary", false],
    ["price", 9.99]
  ];

  for (const [field, value] of typeCases) {
    const body = makeValidBook(`type${Date.now()}${counter++}`);
    body[field] = value;

    await test({
      id: `T${counter}`,
      name: `Invalid data type: ${field}`,
      method: "POST",
      path: createPath,
      expected: 400,
      body,
      tags: ["CREATE_FAIL", "TYPE"]
    });
  }

  // =============================
  // BOUNDARY VALIDATION TESTS
  // =============================

  const boundaryCases = [
    ["year", 999],
    ["year", new Date().getFullYear() + 1],
    ["price", "0"],
    ["price", "10001"]
  ];

  for (const [field, value] of boundaryCases) {
    const body = makeValidBook(`bound${Date.now()}${counter++}`);
    body[field] = value;

    await test({
      id: `T${counter}`,
      name: `Boundary validation: ${field}=${value}`,
      method: "POST",
      path: createPath,
      expected: 400,
      body,
      tags: ["CREATE_FAIL", "BOUNDARY"]
    });
  }

  // =============================
  // LENGTH VALIDATION TESTS
  // =============================

  const lengthCases = [
    ["id", "a"],
    ["title", "x".repeat(151)],
    ["author", "x".repeat(101)],
    ["genre", "x".repeat(51)],
    ["summary", "x".repeat(2001)]
  ];

  for (const [field, value] of lengthCases) {
    const body = makeValidBook(`length${Date.now()}${counter++}`);
    body[field] = value;

    await test({
      id: `T${counter}`,
      name: `Length validation: ${field}`,
      method: "POST",
      path: createPath,
      expected: 400,
      body,
      tags: ["CREATE_FAIL", "LENGTH"]
    });
  }

  // =============================
  // TEMPORAL VALIDATION TESTS
  // =============================

  const temporalBody = makeValidBook(`temporal${Date.now()}`);
  temporalBody.year = new Date().getFullYear() + 5;

  await test({
    id: "T30",
    name: "Future publication year",
    method: "POST",
    path: createPath,
    expected: 400,
    body: temporalBody,
    tags: ["CREATE_FAIL", "TEMPORAL"]
  });

  // =============================
  // UPDATE VALIDATION TESTS
  // =============================

  const invalidUpdate = makeValidUpdate();
  invalidUpdate.year = "not-a-year";

  await test({
    id: "T31",
    name: "Invalid update data type",
    method: "PUT",
    path: updatePath(uniqueId),
    expected: 400,
    body: invalidUpdate,
    tags: ["UPDATE_FAIL", "TYPE"]
  });

  const invalidPriceUpdate = makeValidUpdate();
  invalidPriceUpdate.price = "0";

  await test({
    id: "T32",
    name: "Invalid update price",
    method: "PUT",
    path: updatePath(uniqueId),
    expected: 400,
    body: invalidPriceUpdate,
    tags: ["UPDATE_FAIL", "BOUNDARY"]
  });

  // =============================
  // FINAL OUTPUTS
  // =============================

  const pass = logSummary();
  logCoverage();

  process.exit(pass ? 0 : 1);
}

run().catch(err => {
  console.error("ERROR", err);
  process.exit(2);
});
