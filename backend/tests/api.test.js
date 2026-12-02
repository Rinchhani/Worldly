const BASE_URL = 'http://localhost:5000';

async function runComprehensiveAudit() {
  console.log('🧪 Starting Full WORLDLY API Audit Test Suite against', BASE_URL);
  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`  ✅ PASS: ${message}`);
      passed++;
    } else {
      console.error(`  ❌ FAIL: ${message}`);
      failed++;
    }
  }

  try {
    // ----------------------------------------------------
    // 1. Health Check Audits
    // ----------------------------------------------------
    console.log('\n--- 1. Health Check Endpoint Audits ---');
    const h1 = await fetch(`${BASE_URL}/api/health`);
    const h1Json = await h1.json();
    assert(h1.status === 200, 'GET /api/health returns 200 OK');
    assert(h1Json.status === 'online', 'GET /api/health reports status: online');

    const h2 = await fetch(`${BASE_URL}/health`);
    assert(h2.status === 200, 'GET /health fallback returns 200 OK');

    // ----------------------------------------------------
    // 2. Authentication: Registration Audits
    // ----------------------------------------------------
    console.log('\n--- 2. Auth: Registration Audits ---');
    const userA = {
      name: 'Ada Lovelace',
      email: `ada_${Date.now()}@worldly.atlas`,
      password: 'password123',
    };

    // Standard POST /api/auth/register
    const regRes = await fetch(`${BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userA),
    });
    const regJson = await regRes.json();
    assert(regRes.status === 201, 'POST /api/auth/register returns 201 Created');
    assert(!!regJson.token, 'POST /api/auth/register returns signed JWT token');
    assert(regJson.user.email === userA.email, 'User record created with correct email');
    const tokenA = regJson.token;

    // Fallback POST /auth/register
    const userB = {
      name: 'Charles Babbage',
      email: `charles_${Date.now()}@worldly.atlas`,
      password: 'password123',
    };
    const regFallbackRes = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userB),
    });
    assert(regFallbackRes.status === 201, 'POST /auth/register fallback returns 201 Created');

    // Duplicate email rejection
    const dupRes = await fetch(`${BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userA),
    });
    assert(dupRes.status === 400, 'Duplicate email registration rejected with 400 Bad Request');

    // Invalid input rejection
    const invRegRes = await fetch(`${BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: '', email: 'not-an-email', password: '12' }),
    });
    assert(invRegRes.status === 400, 'Invalid registration inputs rejected with 400');

    // ----------------------------------------------------
    // 3. Authentication: Login Audits
    // ----------------------------------------------------
    console.log('\n--- 3. Auth: Login Audits ---');
    // Standard POST /api/auth/login
    const loginRes = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: userA.email, password: userA.password }),
    });
    const loginJson = await loginRes.json();
    assert(loginRes.status === 200, 'POST /api/auth/login returns 200 OK');
    assert(!!loginJson.token, 'POST /api/auth/login returns valid token');

    // Fallback POST /auth/login
    const loginFallbackRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: userA.email, password: userA.password }),
    });
    assert(loginFallbackRes.status === 200, 'POST /auth/login fallback returns 200 OK');

    // Wrong password
    const wrongPassRes = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: userA.email, password: 'wrongpassword' }),
    });
    assert(wrongPassRes.status === 401, 'Wrong password rejected with 401 Unauthorized');

    // ----------------------------------------------------
    // 4. Authentication: Profile / Me Audits
    // ----------------------------------------------------
    console.log('\n--- 4. Auth: Profile & Me Audits ---');
    // GET /api/auth/me
    const meRes = await fetch(`${BASE_URL}/api/auth/me`, {
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    const meJson = await meRes.json();
    assert(meRes.status === 200, 'GET /api/auth/me returns 200 OK');
    assert(meJson.user.email === userA.email, 'GET /api/auth/me profile matches logged-in user');

    // Fallback GET /auth/me
    const meFallbackRes = await fetch(`${BASE_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    assert(meFallbackRes.status === 200, 'GET /auth/me fallback returns 200 OK');

    // Unauthenticated GET /api/auth/me
    const unauthMeRes = await fetch(`${BASE_URL}/api/auth/me`);
    assert(unauthMeRes.status === 401, 'GET /api/auth/me without token returns 401');

    // PUT /api/auth/profile
    const updateProfRes = await fetch(`${BASE_URL}/api/auth/profile`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenA}`,
      },
      body: JSON.stringify({ name: 'Ada King, Countess of Lovelace', avatar: '🔭' }),
    });
    const updateProfJson = await updateProfRes.json();
    assert(updateProfRes.status === 200, 'PUT /api/auth/profile returns 200 OK');
    assert(updateProfJson.user.name === 'Ada King, Countess of Lovelace', 'Display name updated in DB');
    assert(updateProfJson.user.avatar === '🔭', 'Avatar updated in DB');

    // Fallback PUT /auth/profile
    const updateFallbackRes = await fetch(`${BASE_URL}/auth/profile`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenA}`,
      },
      body: JSON.stringify({ name: 'Countess Ada' }),
    });
    assert(updateFallbackRes.status === 200, 'PUT /auth/profile fallback returns 200 OK');

    // ----------------------------------------------------
    // 5. Tasks Endpoints Audits (CRUD)
    // ----------------------------------------------------
    console.log('\n--- 5. Tasks Endpoint Audits ---');
    // POST /api/tasks (Create)
    const createTaskRes = await fetch(`${BASE_URL}/api/tasks`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenA}`,
      },
      body: JSON.stringify({
        title: 'Audit Geopolitical Supply Chains',
        description: 'Analyzing rare earth mineral logistics in East Asia.',
        countryId: 'japan',
        category: 'economic_analysis',
        priority: 'urgent',
        status: 'pending',
        dueDate: null,
      }),
    });
    const createTaskJson = await createTaskRes.json();
    assert(createTaskRes.status === 201, 'POST /api/tasks returns 201 Created');
    assert(!!createTaskJson.task._id, 'Created task has valid MongoDB _id');
    const taskId = createTaskJson.task._id;

    // Fallback POST /tasks
    const createFallbackRes = await fetch(`${BASE_URL}/tasks`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenA}`,
      },
      body: JSON.stringify({
        title: 'Fallback Task Creation',
        countryId: 'norway',
      }),
    });
    assert(createFallbackRes.status === 201, 'POST /tasks fallback returns 201 Created');

    // GET /api/tasks (List)
    const listTasksRes = await fetch(`${BASE_URL}/api/tasks`, {
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    const listTasksJson = await listTasksRes.json();
    assert(listTasksRes.status === 200, 'GET /api/tasks returns 200 OK');
    assert(listTasksJson.tasks.some((t) => t._id === taskId), 'Tasks list includes created task');

    // Fallback GET /tasks
    const listFallbackRes = await fetch(`${BASE_URL}/tasks`, {
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    assert(listFallbackRes.status === 200, 'GET /tasks fallback returns 200 OK');

    // GET /api/tasks with filters
    const filteredTasksRes = await fetch(`${BASE_URL}/api/tasks?priority=urgent&countryId=japan`, {
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    const filteredTasksJson = await filteredTasksRes.json();
    assert(filteredTasksRes.status === 200, 'GET /api/tasks with query params returns 200 OK');
    assert(filteredTasksJson.tasks.every((t) => t.priority === 'urgent'), 'Filter correctly filters urgent tasks');

    // GET /api/tasks/:id
    const getTaskRes = await fetch(`${BASE_URL}/api/tasks/${taskId}`, {
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    assert(getTaskRes.status === 200, 'GET /api/tasks/:id returns 200 OK');

    // Fallback GET /tasks/:id
    const getTaskFallbackRes = await fetch(`${BASE_URL}/tasks/${taskId}`, {
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    assert(getTaskFallbackRes.status === 200, 'GET /tasks/:id fallback returns 200 OK');

    // PUT /api/tasks/:id (Update)
    const updateTaskRes = await fetch(`${BASE_URL}/api/tasks/${taskId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenA}`,
      },
      body: JSON.stringify({
        status: 'in_progress',
        priority: 'high',
      }),
    });
    const updateTaskJson = await updateTaskRes.json();
    assert(updateTaskRes.status === 200, 'PUT /api/tasks/:id returns 200 OK');
    assert(updateTaskJson.task.status === 'in_progress', 'Task status successfully updated');

    // Fallback PUT /tasks/:id
    const updateTaskFallbackRes = await fetch(`${BASE_URL}/tasks/${taskId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenA}`,
      },
      body: JSON.stringify({ status: 'completed' }),
    });
    assert(updateTaskFallbackRes.status === 200, 'PUT /tasks/:id fallback returns 200 OK');

    // DELETE /api/tasks/:id
    const delTaskRes = await fetch(`${BASE_URL}/api/tasks/${taskId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    assert(delTaskRes.status === 200, 'DELETE /api/tasks/:id returns 200 OK');

    // Verify task is deleted
    const verifyDelRes = await fetch(`${BASE_URL}/api/tasks/${taskId}`, {
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    assert(verifyDelRes.status === 404, 'Accessing deleted task returns 404 Not Found');

    // ----------------------------------------------------
    // 6. Countries Catalog Audits
    // ----------------------------------------------------
    console.log('\n--- 6. Countries Catalog Audits ---');
    // GET /api/countries
    const countriesRes = await fetch(`${BASE_URL}/api/countries`);
    const countriesJson = await countriesRes.json();
    assert(countriesRes.status === 200, 'GET /api/countries returns 200 OK');
    assert(countriesJson.countries.length >= 10, 'GET /api/countries returned catalog with >= 10 countries');

    // Fallback GET /countries
    const countriesFallbackRes = await fetch(`${BASE_URL}/countries`);
    assert(countriesFallbackRes.status === 200, 'GET /countries fallback returns 200 OK');

    // GET /api/countries with search
    const searchRes = await fetch(`${BASE_URL}/api/countries?search=Tokyo`);
    const searchJson = await searchRes.json();
    assert(searchRes.status === 200, 'GET /api/countries?search=Tokyo returns 200 OK');
    assert(searchJson.countries.some((c) => c.id === 'japan'), 'Search by capital returns Japan');

    // GET /api/countries/:id
    const singleCountryRes = await fetch(`${BASE_URL}/api/countries/japan`);
    const singleCountryJson = await singleCountryRes.json();
    assert(singleCountryRes.status === 200, 'GET /api/countries/japan returns 200 OK');
    assert(singleCountryJson.country.name === 'Japan', 'Country dossier has name Japan');

    // Fallback GET /countries/:id
    const singleFallbackRes = await fetch(`${BASE_URL}/countries/japan`);
    assert(singleFallbackRes.status === 200, 'GET /countries/japan fallback returns 200 OK');

    // Non-existent country ID
    const notFoundCountryRes = await fetch(`${BASE_URL}/api/countries/atlantis`);
    assert(notFoundCountryRes.status === 404, 'GET /api/countries/atlantis returns 404 Not Found');

    // ----------------------------------------------------
    // 7. Bookmarks Audits
    // ----------------------------------------------------
    console.log('\n--- 7. Bookmarks Audits ---');
    // POST /api/bookmarks/:countryId (Add)
    const addBookmarkRes = await fetch(`${BASE_URL}/api/bookmarks/norway`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenA}`,
      },
      body: JSON.stringify({ notes: 'Fjord research expedition' }),
    });
    const addBookmarkJson = await addBookmarkRes.json();
    assert(addBookmarkRes.status === 201, 'POST /api/bookmarks/:countryId returns 201 Created');
    assert(addBookmarkJson.action === 'added', 'Bookmark action is added');

    // Fallback POST /bookmarks/:countryId
    const addFallbackRes = await fetch(`${BASE_URL}/bookmarks/chile`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenA}`,
      },
      body: JSON.stringify({ notes: 'Andes mineral survey' }),
    });
    assert(addFallbackRes.status === 201, 'POST /bookmarks/:countryId fallback returns 201 Created');

    // GET /api/bookmarks
    const getBookmarksRes = await fetch(`${BASE_URL}/api/bookmarks`, {
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    const getBookmarksJson = await getBookmarksRes.json();
    assert(getBookmarksRes.status === 200, 'GET /api/bookmarks returns 200 OK');
    assert(getBookmarksJson.countryIds.includes('norway'), 'Bookmarks include norway');
    assert(getBookmarksJson.countryIds.includes('chile'), 'Bookmarks include chile');

    // Fallback GET /bookmarks
    const getBookmarksFallbackRes = await fetch(`${BASE_URL}/bookmarks`, {
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    assert(getBookmarksFallbackRes.status === 200, 'GET /bookmarks fallback returns 200 OK');

    // POST /api/bookmarks/:countryId (Toggle off/remove)
    const toggleOffRes = await fetch(`${BASE_URL}/api/bookmarks/norway`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    const toggleOffJson = await toggleOffRes.json();
    assert(toggleOffRes.status === 200, 'Toggling existing bookmark returns 200 OK');
    assert(toggleOffJson.action === 'removed', 'Toggle correctly removed bookmark');

    // DELETE /api/bookmarks/:countryId
    const delBookmarkRes = await fetch(`${BASE_URL}/api/bookmarks/chile`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    assert(delBookmarkRes.status === 200, 'DELETE /api/bookmarks/:countryId returns 200 OK');

    // ----------------------------------------------------
    // 8. Quiz Audits
    // ----------------------------------------------------
    console.log('\n--- 8. Quiz Audits ---');
    // GET /api/quiz/daily
    const quizRes = await fetch(`${BASE_URL}/api/quiz/daily`);
    const quizJson = await quizRes.json();
    assert(quizRes.status === 200, 'GET /api/quiz/daily returns 200 OK');
    assert(quizJson.questions.length > 0, 'Daily quiz questions list populated');

    // Fallback GET /quiz/daily
    const quizFallbackRes = await fetch(`${BASE_URL}/quiz/daily`);
    assert(quizFallbackRes.status === 200, 'GET /quiz/daily fallback returns 200 OK');

    // POST /api/quiz/answer (Public without user)
    const pubAnswerRes = await fetch(`${BASE_URL}/api/quiz/answer`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ questionId: 'q1', optionId: 'b' }),
    });
    const pubAnswerJson = await pubAnswerRes.json();
    assert(pubAnswerRes.status === 200, 'POST /api/quiz/answer (public) returns 200 OK');
    assert(pubAnswerJson.correct === true, 'Public answer scored accurately');

    // Fallback POST /quiz/answer
    const fallbackAnswerRes = await fetch(`${BASE_URL}/quiz/answer`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ questionId: 'q1', optionId: 'a' }),
    });
    const fallbackAnswerJson = await fallbackAnswerRes.json();
    assert(fallbackAnswerRes.status === 200, 'POST /quiz/answer fallback returns 200 OK');
    assert(fallbackAnswerJson.correct === false, 'Incorrect answer scored accurately');

    // POST /api/quiz/answer (Authenticated with user XP award)
    const authAnswerRes = await fetch(`${BASE_URL}/api/quiz/answer`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenA}`,
      },
      body: JSON.stringify({ questionId: 'q2', optionId: 'b' }),
    });
    const authAnswerJson = await authAnswerRes.json();
    assert(authAnswerRes.status === 200, 'POST /api/quiz/answer (authenticated) returns 200 OK');
    assert(authAnswerJson.correct === true, 'Question 2 answered correctly');
    assert(authAnswerJson.xpGained === 50, '50 XP awarded to logged-in user');

    // ----------------------------------------------------
    // 9. Error Handling & 404 Route Catch-All Audit
    // ----------------------------------------------------
    console.log('\n--- 9. Error Handling & Unknown Routes ---');
    const badRouteRes = await fetch(`${BASE_URL}/api/non_existent_route`);
    const badRouteJson = await badRouteRes.json();
    assert(badRouteRes.status === 404, 'Undefined route returns 404 Not Found');
    assert(badRouteJson.message.includes('not found'), 'Undefined route gives descriptive 404 message');

    console.log(`\n================================`);
    console.log(`🎯 Complete Audit Results: ${passed} Passed, ${failed} Failed`);
    console.log(`================================`);
    if (failed > 0) process.exit(1);
  } catch (err) {
    console.error('❌ Audit execution error:', err);
    process.exit(1);
  }
}

runComprehensiveAudit();
