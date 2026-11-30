const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const base = path.resolve(__dirname, "..");
const configPath = path.join(base, "js", "config.js");
const lessonsPath = path.join(base, "js", "lessons.js");
const appPath = path.join(base, "js", "app.js");

function loadAppOptions() {
    let capturedOptions;

    const sandbox = vm.createContext({
        console,
        Date,
        Intl,
        setTimeout: (...args) => setTimeout(...args),
        clearTimeout: (...args) => clearTimeout(...args),
        encodeURIComponent,
        fetch: (...args) => global.fetch(...args)
    });

    sandbox.Vue = {
        createApp(options) {
            capturedOptions = options;
            return { mount() {} };
        }
    };
    sandbox.window = sandbox;
    sandbox.window.afterClassConfig = { apiBase: "http://localhost:4000" };

    if (fs.existsSync(configPath)) {
        vm.runInContext(fs.readFileSync(configPath, "utf8"), sandbox, { filename: configPath });
    }
    vm.runInContext(fs.readFileSync(lessonsPath, "utf8"), sandbox, { filename: lessonsPath });
    vm.runInContext(fs.readFileSync(appPath, "utf8"), sandbox, { filename: appPath });

    return capturedOptions;
}

function freshState() {
    const options = loadAppOptions();
    const state = options.data.call(options);
    return { options, state };
}

function makeContext(state, options) {
    for (const [name, fn] of Object.entries(options.methods || {})) {
        state[name] = fn;
    }
    for (const [name, fn] of Object.entries(options.computed || {})) {
        Object.defineProperty(state, name, {
            configurable: true,
            get() {
                return fn.call(this);
            }
        });
    }
    return state;
}

function withFetch(handler, run) {
    const originalFetch = global.fetch;
    global.fetch = handler;
    return Promise.resolve(run()).finally(() => {
        global.fetch = originalFetch;
    });
}

function okJson(body, status = 200) {
    return { ok: true, status, json: async () => body };
}

function failJson(error, status = 400) {
    return { ok: false, status, json: async () => ({ error }) };
}

test("lesson data contains 12 lessons with five spaces and canonical fields", () => {
    const { state } = freshState();

    assert.equal(state.lessons.length, 12);
    assert.ok(state.lessons.every((lesson) => lesson.space === 5));
    assert.ok(state.lessons.every((lesson) => lesson.capacity === 5));
    assert.ok(state.lessons.every((lesson) => typeof lesson.topic === "string"));
    assert.ok(state.lessons.every((lesson) => typeof lesson.location === "string"));
    assert.ok(state.lessons.every((lesson) => typeof lesson.ageRange === "string"));
    assert.ok(state.lessons.every((lesson) => typeof lesson.teacherId === "string"));
    assert.ok(state.lessons.every((lesson) => typeof lesson.price === "number"));
});

test("data starts with an empty cart and lesson-list view", () => {
    const { state } = freshState();

    assert.deepEqual(state.cart, []);
    assert.equal(state.currentView, "lessons");
    assert.equal(state.sortBy, "topic");
    assert.equal(state.sortDirection, "asc");
});

test("displayedLessons sorts by topic ascending", () => {
    const { options, state } = freshState();
    state.sortBy = "topic";
    state.sortDirection = "asc";
    const context = makeContext(state, options);

    const topics = context.displayedLessons.map((lesson) => lesson.topic);
    assert.deepEqual(topics, [...topics].sort((a, b) => a.localeCompare(b)));
});

test("displayedLessons sorts by topic descending", () => {
    const { options, state } = freshState();
    state.sortBy = "topic";
    state.sortDirection = "desc";
    const context = makeContext(state, options);

    const topics = context.displayedLessons.map((lesson) => lesson.topic);
    assert.deepEqual(topics, [...topics].sort((a, b) => b.localeCompare(a)));
});

test("displayedLessons sorts by location ascending", () => {
    const { options, state } = freshState();
    state.sortBy = "location";
    state.sortDirection = "asc";
    const context = makeContext(state, options);

    const locations = context.displayedLessons.map((lesson) => lesson.location);
    assert.deepEqual(locations, [...locations].sort((a, b) => a.localeCompare(b)));
});

test("displayedLessons sorts by location descending", () => {
    const { options, state } = freshState();
    state.sortBy = "location";
    state.sortDirection = "desc";
    const context = makeContext(state, options);

    const locations = context.displayedLessons.map((lesson) => lesson.location);
    assert.deepEqual(locations, [...locations].sort((a, b) => b.localeCompare(a)));
});

test("displayedLessons sorts by price ascending", () => {
    const { options, state } = freshState();
    state.sortBy = "price";
    state.sortDirection = "asc";
    const context = makeContext(state, options);

    const prices = context.displayedLessons.map((lesson) => lesson.price);
    assert.deepEqual(prices, [...prices].sort((a, b) => a - b));
});

test("displayedLessons sorts by price descending", () => {
    const { options, state } = freshState();
    state.sortBy = "price";
    state.sortDirection = "desc";
    const context = makeContext(state, options);

    const prices = context.displayedLessons.map((lesson) => lesson.price);
    assert.deepEqual(prices, [...prices].sort((a, b) => b - a));
});

test("displayedLessons sorts by spaces ascending", () => {
    const { options, state } = freshState();
    state.lessons[0].space = 1;
    state.lessons[1].space = 4;
    state.sortBy = "space";
    state.sortDirection = "asc";
    const context = makeContext(state, options);

    const spaces = context.displayedLessons.map((lesson) => lesson.space);
    assert.deepEqual(spaces, [...spaces].sort((a, b) => a - b));
});

test("displayedLessons sorts by spaces descending", () => {
    const { options, state } = freshState();
    state.lessons[0].space = 1;
    state.lessons[1].space = 4;
    state.sortBy = "space";
    state.sortDirection = "desc";
    const context = makeContext(state, options);

    const spaces = context.displayedLessons.map((lesson) => lesson.space);
    assert.deepEqual(spaces, [...spaces].sort((a, b) => b - a));
});

test("displayedLessons does not mutate the source lesson array", () => {
    const { options, state } = freshState();
    const originalOrder = state.lessons.map((lesson) => lesson._id);
    state.sortBy = "price";
    state.sortDirection = "desc";
    const context = makeContext(state, options);

    void context.displayedLessons;

    assert.deepEqual(state.lessons.map((lesson) => lesson._id), originalOrder);
});

test("addToCart reserves one place and records the lesson id", () => {
    const { options, state } = freshState();
    const context = makeContext(state, options);
    const lesson = state.lessons[0];
    const initialSpace = lesson.space;

    context.addToCart(lesson);

    assert.equal(lesson.space, initialSpace - 1);
    assert.deepEqual(state.cart, [lesson._id]);
});

test("addToCart does nothing when no spaces remain", () => {
    const { options, state } = freshState();
    const context = makeContext(state, options);
    const lesson = state.lessons[0];
    lesson.space = 0;

    context.addToCart(lesson);

    assert.equal(lesson.space, 0);
    assert.deepEqual(state.cart, []);
});

test("removeFromCart restores one reserved place", () => {
    const { options, state } = freshState();
    const context = makeContext(state, options);
    const lesson = state.lessons[0];
    context.addToCart(lesson);
    context.addToCart(lesson);

    context.removeFromCart(lesson._id);

    assert.equal(state.cart.length, 1);
    assert.equal(lesson.space, 4);
});

test("cartItems groups repeated lesson ids with a quantity", () => {
    const { options, state } = freshState();
    const context = makeContext(state, options);
    const lesson = state.lessons[0];
    context.addToCart(lesson);
    context.addToCart(lesson);

    assert.equal(context.cartItems.length, 1);
    assert.equal(context.cartItems[0].lesson._id, lesson._id);
    assert.equal(context.cartItems[0].quantity, 2);
});

test("cartCount counts every reserved place", () => {
    const { options, state } = freshState();
    const context = makeContext(state, options);
    context.addToCart(state.lessons[0]);
    context.addToCart(state.lessons[1]);

    assert.equal(context.cartCount, 2);
});

test("cartTotal sums each line total", () => {
    const { options, state } = freshState();
    const context = makeContext(state, options);
    const first = state.lessons[0];
    const second = state.lessons[1];
    context.addToCart(first);
    context.addToCart(first);
    context.addToCart(second);

    assert.equal(context.cartTotal, first.price * 2 + second.price);
});

test("toggleCart switches between lessons and booking views", () => {
    const { options, state } = freshState();
    const context = makeContext(state, options);

    context.toggleCart();
    assert.equal(state.currentView, "booking");

    context.toggleCart();
    assert.equal(state.currentView, "lessons");
});

test("checkout starts with empty fields, no errors and no success", () => {
    const { state } = freshState();

    assert.deepEqual(state.checkoutForm, { name: "", phone: "" });
    assert.deepEqual(state.checkoutErrors, { name: "", phone: "" });
    assert.equal(state.checkoutSuccess, false);
});

test("validateName accepts alphabetic words separated by single spaces", () => {
    const { options, state } = freshState();
    const context = makeContext(state, options);

    assert.equal(context.validateName("Priya Bundhoo"), true);
    assert.equal(context.validateName("  Priya Bundhoo  "), true);
    assert.equal(context.validateName("Jean"), true);
});

test("validateName rejects digits, double spaces and empty values", () => {
    const { options, state } = freshState();
    const context = makeContext(state, options);

    assert.equal(context.validateName("Priya123"), false);
    assert.equal(context.validateName("Jean  Paul"), false);
    assert.equal(context.validateName("Jean-Paul"), false);
    assert.equal(context.validateName(""), false);
});

test("validatePhone accepts 7 or 8 digits after trimming", () => {
    const { options, state } = freshState();
    const context = makeContext(state, options);

    assert.equal(context.validatePhone("1234567"), true);
    assert.equal(context.validatePhone(" 12345678 "), true);
});

test("validatePhone rejects wrong lengths and non-digits", () => {
    const { options, state } = freshState();
    const context = makeContext(state, options);

    assert.equal(context.validatePhone("123456"), false);
    assert.equal(context.validatePhone("123456789"), false);
    assert.equal(context.validatePhone("123 4567"), false);
    assert.equal(context.validatePhone("abcdefg"), false);
});

test("checkoutValid is false for an empty cart or invalid details", () => {
    const { options, state } = freshState();
    const context = makeContext(state, options);

    assert.equal(context.checkoutValid, false);

    context.addToCart(state.lessons[0]);
    assert.equal(context.checkoutValid, false);

    state.checkoutForm.name = "Priya123";
    state.checkoutForm.phone = "12345678";
    assert.equal(context.checkoutValid, false);

    state.checkoutForm.name = "Priya Bundhoo";
    state.checkoutForm.phone = "123";
    assert.equal(context.checkoutValid, false);

    state.checkoutForm.phone = "12345678";
    assert.equal(context.checkoutValid, true);

    state.checkoutSubmitting = true;
    assert.equal(context.checkoutValid, false);
});

test("submitCheckout reports both invalid fields and no success", async () => {
    const { options, state } = freshState();
    const context = makeContext(state, options);
    state.checkoutForm.name = "Priya123";
    state.checkoutForm.phone = "123";

    await context.submitCheckout();

    assert.ok(state.checkoutErrors.name.length > 0);
    assert.ok(state.checkoutErrors.phone.length > 0);
    assert.equal(state.checkoutSuccess, false);
});

test("submitCheckout rejects an empty cart even with valid details", async () => {
    const { options, state } = freshState();
    const context = makeContext(state, options);
    state.checkoutForm.name = "Priya Bundhoo";
    state.checkoutForm.phone = "12345678";

    await context.submitCheckout();

    assert.match(state.checkoutError, /at least one lesson/i);
    assert.equal(state.checkoutSuccess, false);
});

test("submitCheckout clears errors and shows success for valid input", async () => {
    await withFetch(async (url) => {
        if (String(url).includes("/orders")) {
            return okJson({ _id: "order-1" }, 201);
        }
        if (String(url).includes("/enrolment/")) {
            return okJson({ lessonId: "unknown", count: 0 });
        }
        if (String(url).includes("/lessons/")) {
            return okJson({});
        }
        return failJson("Not found", 404);
    }, async () => {
        const { options, state } = freshState();
        const context = makeContext(state, options);
        context.addToCart(state.lessons[0]);
        state.checkoutForm.name = "Priya Bundhoo";
        state.checkoutForm.phone = "12345678";

        await context.submitCheckout();

        assert.equal(state.checkoutErrors.name, "");
        assert.equal(state.checkoutErrors.phone, "");
        assert.equal(state.checkoutSuccess, true);
        assert.equal(state.cart.length, 0);
        assert.equal(state.checkoutSubmitting, false);
    });
});

test("submitCheckout ignores a duplicate click while a request is in flight", async () => {
    let releaseFirst;
    const calls = [];

    await withFetch(async (url, options = {}) => {
        calls.push({ url: String(url), options });
        if (String(url).endsWith("/orders") && calls.filter((call) => call.url.endsWith("/orders")).length === 1) {
            await new Promise((resolve) => {
                releaseFirst = resolve;
            });
            return okJson({ _id: "order-1" }, 201);
        }
        if (String(url).includes("/enrolment/")) {
            return okJson({ lessonId: "unknown", count: 0 });
        }
        return okJson({});
    }, async () => {
        const { options, state } = freshState();
        const context = makeContext(state, options);
        context.addToCart(state.lessons[0]);
        state.checkoutForm.name = "Priya Bundhoo";
        state.checkoutForm.phone = "12345678";

        const first = context.submitCheckout();
        const second = context.submitCheckout();
        releaseFirst();
        await Promise.all([first, second]);

        const orderCalls = calls.filter((call) => call.url.endsWith("/orders"));
        assert.equal(orderCalls.length, 1, "only one order request may be sent");
        assert.equal(state.checkoutSuccess, true);
    });
});

test("loadLessons fetches lessons from the API and replaces local seed data", async () => {
    const apiLessons = [
        { _id: "mathematics-support", topic: "Mathematics Support", location: "Quatre Bornes", price: 1800, space: 4, capacity: 5, description: "From API", ageRange: "11–14", schedule: "Tue 16:00–17:15", icon: "fa-calculator", teacherId: "teacher-amita" }
    ];

    await withFetch(async (url) => {
        assert.ok(String(url).includes("/lessons"));
        if (String(url).includes("/enrolment/")) {
            return okJson({ lessonId: "mathematics-support", count: 0 });
        }
        return okJson(apiLessons);
    }, async () => {
        const { options, state } = freshState();
        const context = makeContext(state, options);
        await context.loadLessons();

        assert.deepEqual(context.lessons, apiLessons);
        assert.equal(context.apiError, "");
    });
});

test("loadLessons keeps local data and sets a dismissible error on API failure", async () => {
    await withFetch(async () => {
        throw new Error("Network down");
    }, async () => {
        const { options, state } = freshState();
        const context = makeContext(state, options);
        const localCount = context.lessons.length;
        await context.loadLessons();

        assert.equal(context.lessons.length, localCount);
        assert.ok(String(context.apiError).length > 0);
        context.dismissApiError();
        assert.equal(context.apiError, "");
    });
});

test("searchLessons calls GET /lessons?search=<query> and updates lessons", async () => {
    const calls = [];
    const searchResults = [
        { _id: "science-discovery", topic: "Science Discovery", location: "Ebene", price: 2100, space: 5, capacity: 5, description: "Science", ageRange: "9–12", schedule: "Wed 15:45–17:00", icon: "fa-flask", teacherId: "teacher-raj" }
    ];

    await withFetch(async (url) => {
        calls.push(String(url));
        if (String(url).includes("/enrolment/")) {
            return okJson({ lessonId: "science-discovery", count: 0 });
        }
        return okJson(searchResults);
    }, async () => {
        const { options, state } = freshState();
        const context = makeContext(state, options);
        context.searchQuery = "science";
        await context.searchLessons();

        assert.ok(calls.some((url) => url.includes("/lessons?search=science")));
        assert.deepEqual(context.lessons, searchResults);
    });
});

test("loadTeachers fetches teachers with firstName and lastName from the API", async () => {
    const teachers = [
        { _id: "teacher-amita", firstName: "Amita", lastName: "Ramful", subject: "Mathematics", bio: "Bio", photo: "/images/teacher-amita.svg" }
    ];

    await withFetch(async (url) => {
        assert.ok(String(url).includes("/teachers"));
        return okJson(teachers);
    }, async () => {
        const { options, state } = freshState();
        const context = makeContext(state, options);
        await context.loadTeachers();

        assert.deepEqual(context.teachers, teachers);
    });
});

test("teacherFullName and teacherPhotoUrl use the API teacher fields and apiBase", () => {
    const { options, state } = freshState();
    const context = makeContext(state, options);
    const teacher = { firstName: "Amita", lastName: "Ramful", photo: "/images/teacher-amita.svg" };
    const configSource = fs.readFileSync(configPath, "utf8");
    const configuredApiBase = [...configSource.matchAll(/apiBase:\s*"([^"]+)"/g)].pop()[1];

    assert.equal(context.teacherFullName(teacher), "Amita Ramful");
    assert.equal(context.teacherPhotoUrl(teacher), `${configuredApiBase}/images/teacher-amita.svg`);
    assert.equal(context.teacherPhotoUrl({ photo: "https://cdn.example.com/a.svg" }), "https://cdn.example.com/a.svg");
});

test("loadTeacherLessons fetches lessons for a selected teacher", async () => {
    const teacherLessons = [
        { _id: "mathematics-support", topic: "Mathematics Support", location: "Quatre Bornes", price: 1800, space: 5, capacity: 5, description: "Math", ageRange: "11–14", schedule: "Tue 16:00–17:15", icon: "fa-calculator", teacherId: "teacher-amita" }
    ];

    await withFetch(async (url) => {
        if (String(url).includes("/enrolment/")) {
            return okJson({ lessonId: "mathematics-support", count: 0 });
        }
        assert.ok(String(url).includes("/teachers/teacher-amita/lessons"));
        return okJson(teacherLessons);
    }, async () => {
        const { options, state } = freshState();
        const context = makeContext(state, options);
        context.teachers = [{ _id: "teacher-amita", firstName: "Amita", lastName: "Ramful", subject: "Mathematics", bio: "Bio", photo: "/images/teacher-amita.svg" }];
        await context.loadTeacherLessons("teacher-amita");

        assert.equal(context.selectedTeacherId, "teacher-amita");
        assert.deepEqual(context.teacherLessons, teacherLessons);
    });
});

test("loadEnrolment fetches enrolment count for a lesson", async () => {
    await withFetch(async (url) => {
        assert.ok(String(url).includes("/enrolment/mathematics-support"));
        return okJson({ lessonId: "mathematics-support", count: 3 });
    }, async () => {
        const { options, state } = freshState();
        const context = makeContext(state, options);
        await context.loadEnrolment("mathematics-support");

        assert.equal(context.enrolments["mathematics-support"], 3);
    });
});

test("submitCheckout posts spaces and PUTs the exact remaining target value", async () => {
    const calls = [];

    await withFetch(async (url, options = {}) => {
        calls.push({ url: String(url), options });
        if (String(url).endsWith("/orders")) {
            return okJson({ _id: "order-1" }, 201);
        }
        if (String(url).includes("/enrolment/")) {
            return okJson({ lessonId: "unknown", count: 0 });
        }
        if (String(url).includes("/lessons/")) {
            return okJson({});
        }
        return failJson("Not found", 404);
    }, async () => {
        const { options, state } = freshState();
        const context = makeContext(state, options);
        const lesson = state.lessons.find((item) => item._id === "mathematics-support");
        context.addToCart(lesson);
        context.addToCart(lesson);
        state.checkoutForm.name = "Priya Bundhoo";
        state.checkoutForm.phone = "12345678";

        await context.submitCheckout();

        const orderCall = calls.find((call) => call.url.endsWith("/orders"));
        assert.ok(orderCall);
        const orderBody = JSON.parse(orderCall.options.body);
        assert.deepEqual(orderBody, {
            name: "Priya Bundhoo",
            phone: "12345678",
            items: [{ lessonId: "mathematics-support", spaces: 2 }]
        });

        const putCalls = calls.filter((call) => call.url.includes("/lessons/mathematics-support") && call.options.method === "PUT");
        assert.equal(putCalls.length, 1);
        assert.deepEqual(JSON.parse(putCalls[0].options.body), { field: "space", value: 3 });
        assert.equal(context.checkoutSuccess, true);
    });
});

test("a failed PUT prevents a success confirmation", async () => {
    await withFetch(async (url) => {
        if (String(url).endsWith("/orders")) {
            return okJson({ _id: "order-1" }, 201);
        }
        if (String(url).includes("/lessons/")) {
            return failJson("Space update failed", 500);
        }
        if (String(url).includes("/enrolment/")) {
            return okJson({ lessonId: "unknown", count: 0 });
        }
        return failJson("Not found", 404);
    }, async () => {
        const { options, state } = freshState();
        const context = makeContext(state, options);
        context.addToCart(state.lessons[0]);
        state.checkoutForm.name = "Priya Bundhoo";
        state.checkoutForm.phone = "12345678";

        await context.submitCheckout();

        assert.equal(context.checkoutSuccess, false);
        assert.match(context.checkoutError, /Space update failed/);
    });
});

test("submitCheckout reports API failure clearly and does not show success", async () => {
    await withFetch(async (url) => {
        if (String(url).endsWith("/orders")) {
            return failJson("Invalid order", 400);
        }
        return okJson({});
    }, async () => {
        const { options, state } = freshState();
        const context = makeContext(state, options);
        context.addToCart(state.lessons[0]);
        state.checkoutForm.name = "Priya Bundhoo";
        state.checkoutForm.phone = "12345678";

        await context.submitCheckout();

        assert.equal(context.checkoutSuccess, false);
        assert.ok(String(context.checkoutError).length > 0);
    });
});

test("booking summary stays mounted after checkout success or error", () => {
    const html = fs.readFileSync(path.join(base, "index.html"), "utf8");

    assert.match(
        html,
        /<aside class="booking-summary"[^>]*v-if="[^"]*checkoutSuccess[^"]*checkoutError[^"]*"/
    );
});

test("checkout button is disabled unless checkoutValid is true", () => {
    const html = fs.readFileSync(path.join(base, "index.html"), "utf8");

    assert.match(html, /:disabled="!checkoutValid"/);
});

test("teacher cards use photo URLs and split names", () => {
    const html = fs.readFileSync(path.join(base, "index.html"), "utf8");

    assert.match(html, /:src="teacherPhotoUrl\(teacher\)"/);
    assert.match(html, /teacherFullName\(teacher\)/);
    assert.doesNotMatch(html, /\{\{ teacher\.name \}\}/);
});
