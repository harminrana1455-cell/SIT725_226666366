
const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';
const API_BASE = '/api/books';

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
  IMMUTABLE: 0
};

const uniqueId = `b${Date.now()}`;

const createPath = () => API_BASE;
const updatePath = (id) => `${API_BASE}/${id}`;

const makeValidBook = (id) => ({
  id,
  title: 'The Test Book',
  author: 'Test Author',
  year: 2020,
  genre: 'Fiction',
  summary: 'A valid summary for testing the books API.',
  price: '29.99'
});

const makeValidUpdate = () => ({
  title: 'Updated Test Book',
  author: 'Updated Author',
  year: 2021,
  genre: 'Science',
  summary: 'This is the updated summary for the test book.',
  price: '39.99'
});

const logHeader = () => {
  console.log('SIT725_VALIDATION_TESTS');
  console.log(`BASE_URL=${BASE_URL}`);
  console.log(`API_BASE=${API_BASE}`);
  console.log(`INFO|Generated uniqueId=${uniqueId}`);
};

const logResult = (result) => {
  console.log(
    `TEST|${result.id}|${result.name}|${result.method}|${result.path}|expected=${result.expected}|actual=${result.actual}|pass=${result.pass ? 'Y' : 'N'}`
  );
};

const logSummary = () => {
  const failed = results.filter((result) => !result.pass).length;
  const passed = results.length - failed;

  console.log(
    `SUMMARY|pass=${failed === 0 ? 'Y' : 'N'}|failed=${failed}|total=${results.length}`
  );

  return failed === 0;
};

const logCoverage = () => {
  console.log(
    'COVERAGE|' +
    Object.entries(coverageTracker)
      .map(([key, value]) => `${key}=${value}`)
      .join('|')
  );
};

const http = async (method, path, body) => {
  const options = {
    method,
    headers: {
      'Content-Type': 'application/json'
    }
  };

  if (body !== undefined) {
    options.body = JSON.stringify(body);
  }

  const response = await fetch(`${BASE_URL}${path}`, options);

  return {
    status: response.status,
    body: await response.text()
  };
};

const test = async ({
  id,
  name,
  method,
  path,
  expected,
  body,
  tags = []
}) => {
  try {
    const response = await http(method, path, body);
    const pass = response.status === expected;

    const result = {
      id,
      name,
      method,
      path,
      expected,
      actual: response.status,
      pass
    };

    results.push(result);

    if (!pass) {
      tags.forEach((tag) => {
        if (Object.prototype.hasOwnProperty.call(coverageTracker, tag)) {
          coverageTracker[tag]++;
        }
      });
    } else if (tags.length > 0) {
      tags.forEach((tag) => {
        if (Object.prototype.hasOwnProperty.call(coverageTracker, tag)) {
          coverageTracker[tag]++;
        }
      });
    }

    logResult(result);

    if (!pass) {
      console.log(`DETAIL|${id}|${response.body}`);
    }

    return response;
  } catch (error) {
    const result = {
      id,
      name,
      method,
      path,
      expected,
      actual: 'ERROR',
      pass: false
    };

    results.push(result);
    logResult(result);
    console.log(`ERROR|${id}|${error.message}`);

    return null;
  }
};

const run = async () => {
  logHeader();

  // Mandatory assessment tests: T01-T05

  await test({
    id: 'T01',
    name: 'Valid create',
    method: 'POST',
    path: createPath(),
    expected: 201,
    body: makeValidBook(uniqueId),
    tags: []
  });

  await test({
    id: 'T02',
    name: 'Duplicate ID',
    method: 'POST',
    path: createPath(),
    expected: 409,
    body: makeValidBook(uniqueId),
    tags: ['CREATE_FAIL']
  });

  await test({
    id: 'T03',
    name: 'Immutable ID on update',
    method: 'PUT',
    path: updatePath(uniqueId),
    expected: 400,
    body: { id: 'changed-id' },
    tags: ['UPDATE_FAIL', 'IMMUTABLE']
  });

  await test({
    id: 'T04',
    name: 'Unknown field CREATE',
    method: 'POST',
    path: createPath(),
    expected: 400,
    body: {
      ...makeValidBook(`unknown${Date.now()}`),
      unexpectedField: 'not allowed'
    },
    tags: ['CREATE_FAIL', 'UNKNOWN_CREATE']
  });

  await test({
    id: 'T05',
    name: 'Unknown field UPDATE',
    method: 'PUT',
    path: updatePath(uniqueId),
    expected: 400,
    body: { unexpectedField: 'not allowed' },
    tags: ['UPDATE_FAIL', 'UNKNOWN_UPDATE']
  });

  // Required field validation

  const requiredFields = [
    'id',
    'title',
    'author',
    'year',
    'genre',
    'summary',
    'price'
  ];

  for (let i = 0; i < requiredFields.length; i++) {
    const field = requiredFields[i];
    const book = makeValidBook(`required${i}${Date.now()}`);

    delete book[field];

    await test({
      id: `REQ-${i + 2}`,
      name: `Missing required field: ${field}`,
      method: 'POST',
      path: createPath(),
      expected: 400,
      body: book,
      tags: ['CREATE_FAIL', 'REQUIRED']
    });
  }

  // Data type validation

  const typeTests = [
    {
      field: 'title',
      value: 123
    },
    {
      field: 'author',
      value: 123
    },
    {
      field: 'year',
      value: '2020'
    },
    {
      field: 'genre',
      value: 123
    },
    {
      field: 'summary',
      value: 123
    },
    {
      field: 'price',
      value: 29.99
    }
  ];

  for (let i = 0; i < typeTests.length; i++) {
    const item = typeTests[i];
    const book = makeValidBook(`type${i}${Date.now()}`);

    book[item.field] = item.value;

    await test({
      id: `TYPE-${i + 9}`,
      name: `Invalid data type: ${item.field}`,
      method: 'POST',
      path: createPath(),
      expected: 400,
      body: book,
      tags: ['CREATE_FAIL', 'TYPE']
    });
  }

  // Boundary validation

  const boundaryTests = [
    {
      id: 'BOUND-15',
      name: 'Boundary validation: year=999',
      field: 'year',
      value: 999
    },
    {
      id: 'BOUND-16',
      name: 'Boundary validation: price=0',
      field: 'price',
      value: '0'
    },
    {
      id: 'BOUND-17',
      name: 'Boundary validation: price=10001',
      field: 'price',
      value: '10001'
    }
  ];

  for (const item of boundaryTests) {
    const book = makeValidBook(`boundary${Date.now()}${Math.random()}`);

    book[item.field] = item.value;

    await test({
      id: item.id,
      name: item.name,
      method: 'POST',
      path: createPath(),
      expected: 400,
      body: book,
      tags: ['CREATE_FAIL', 'BOUNDARY']
    });
  }

  // Length validation

  const lengthTests = [
    {
      id: 'LENGTH-18',
      field: 'id',
      value: 'this-book-id-is-too-long'
    },
    {
      id: 'LENGTH-19',
      field: 'title',
      value: 'T'.repeat(151)
    },
    {
      id: 'LENGTH-20',
      field: 'author',
      value: 'A'.repeat(101)
    },
    {
      id: 'LENGTH-21',
      field: 'genre',
      value: 'G'.repeat(51)
    },
    {
      id: 'LENGTH-22',
      field: 'summary',
      value: 'S'.repeat(2001)
    }
  ];

  for (const item of lengthTests) {
    const book = makeValidBook(`length${Date.now()}${Math.random()}`);

    book[item.field] = item.value;

    await test({
      id: item.id,
      name: `Length validation: ${item.field}`,
      method: 'POST',
      path: createPath(),
      expected: 400,
      body: book,
      tags: ['CREATE_FAIL', 'LENGTH']
    });
  }

  // Temporal validation

  await test({
    id: 'TEMP-01',
    name: 'Future publication year',
    method: 'POST',
    path: createPath(),
    expected: 400,
    body: {
      ...makeValidBook(`future${Date.now()}`),
      year: new Date().getFullYear() + 1
    },
    tags: ['CREATE_FAIL', 'TEMPORAL']
  });

  // Invalid update validation

  await test({
    id: 'UPDATE-01',
    name: 'Invalid update data type',
    method: 'PUT',
    path: updatePath(uniqueId),
    expected: 400,
    body: { year: 'not-a-number' },
    tags: ['UPDATE_FAIL', 'TYPE']
  });

  await test({
    id: 'UPDATE-02',
    name: 'Invalid update price',
    method: 'PUT',
    path: updatePath(uniqueId),
    expected: 400,
    body: { price: '0' },
    tags: ['UPDATE_FAIL', 'BOUNDARY']
  });

  // Successful update validation

  await test({
    id: 'UPDATE-03',
    name: 'Valid update',
    method: 'PUT',
    path: updatePath(uniqueId),
    expected: 200,
    body: makeValidUpdate(),
    tags: []
  });

  // Final outputs

  const pass = logSummary();
  logCoverage();

  process.exit(pass ? 0 : 1);
};

run();
