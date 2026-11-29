const { createApp } = Vue;

createApp({
    data() {
        return {
            siteName: "AfterClass",
            tagline: "Learning continues beyond the classroom.",
            currentTerm: "Term 1 · 2026",
            currentYear: new Date().getFullYear(),
            apiBase: (window.afterClassConfig && window.afterClassConfig.apiBase) || "http://localhost:4000",
            lessons: window.afterClassLessons.map((lesson) => ({ ...lesson })),
            cart: [],
            currentView: "lessons",
            sortBy: "topic",
            sortDirection: "asc",
            checkoutForm: { name: "", phone: "" },
            checkoutErrors: { name: "", phone: "" },
            checkoutSuccess: false,
            checkoutError: "",
            checkoutSubmitting: false,
            apiError: "",
            searchQuery: "",
            teachers: [],
            selectedTeacherId: "",
            teacherLessons: [],
            enrolments: {}
        };
    },

    computed: {
        displayedLessons() {
            const direction = this.sortDirection === "asc" ? 1 : -1;

            return [...this.lessons].sort((first, second) => {
                let result;

                if (this.sortBy === "price" || this.sortBy === "space") {
                    result = Number(first[this.sortBy]) - Number(second[this.sortBy]);
                } else {
                    result = String(first[this.sortBy] || "").localeCompare(String(second[this.sortBy] || ""));
                }

                if (result === 0) {
                    result = String(first.topic || "").localeCompare(String(second.topic || ""));
                }

                return result * direction;
            });
        },

        cartCount() {
            return this.cart.length;
        },

        cartItems() {
            return this.cart.reduce((items, lessonId) => {
                const existingItem = items.find((item) => item.lesson._id === lessonId);

                if (existingItem) {
                    existingItem.quantity += 1;
                    return items;
                }

                const lesson = this.lessons.find((item) => item._id === lessonId);

                if (lesson) {
                    items.push({ lesson, quantity: 1 });
                }

                return items;
            }, []);
        },

        cartTotal() {
            return this.cartItems.reduce((total, item) => {
                return total + item.lesson.price * item.quantity;
            }, 0);
        },

        checkoutValid() {
            const name = String(this.checkoutForm.name).trim();
            const phone = String(this.checkoutForm.phone).trim();

            return (
                !this.checkoutSubmitting &&
                this.cartItems.length > 0 &&
                this.validateName(name) &&
                this.validatePhone(phone)
            );
        },

        selectedTeacher() {
            return this.teachers.find((teacher) => teacher._id === this.selectedTeacherId) || null;
        }
    },

    methods: {
        async apiFetch(path, options = {}) {
            const response = await fetch(`${this.apiBase}${path}`, options);
            let data = null;

            try {
                data = await response.json();
            } catch (error) {
                data = null;
            }

            if (!response.ok) {
                const message = data && data.error ? data.error : `Request failed (${response.status})`;
                throw new Error(message);
            }

            return data;
        },

        addToCart(lesson) {
            if (!lesson || lesson.space <= 0) {
                return;
            }

            lesson.space -= 1;
            this.cart.push(lesson._id);
            this.checkoutSuccess = false;
            this.checkoutError = "";
        },

        removeFromCart(lessonId) {
            const index = this.cart.lastIndexOf(lessonId);

            if (index === -1) {
                return;
            }

            this.cart.splice(index, 1);

            const lesson = this.lessons.find((item) => item._id === lessonId);

            if (lesson && lesson.space < lesson.capacity) {
                lesson.space += 1;
            }

            this.checkoutSuccess = false;
            this.checkoutError = "";
        },

        toggleCart() {
            this.currentView = this.currentView === "lessons" ? "booking" : "lessons";
        },

        showLessons() {
            this.currentView = "lessons";
        },

        async showTeachers() {
            this.currentView = "teachers";
            if (!this.teachers.length) {
                await this.loadTeachers();
            }
        },

        dismissApiError() {
            this.apiError = "";
        },

        validateName(value) {
            return /^[A-Za-z]+(?: [A-Za-z]+)*$/.test(String(value).trim());
        },

        validatePhone(value) {
            return /^\d{7,8}$/.test(String(value).trim());
        },

        teacherFullName(teacher) {
            if (!teacher) {
                return "";
            }
            return [teacher.firstName, teacher.lastName].filter(Boolean).join(" ");
        },

        teacherPhotoUrl(teacher) {
            if (!teacher || !teacher.photo) {
                return "";
            }

            const photo = String(teacher.photo);
            if (/^https?:\/\//i.test(photo)) {
                return photo;
            }

            return `${this.apiBase}${photo.startsWith("/") ? "" : "/"}${photo}`;
        },

        enrolmentCount(lessonId) {
            const count = this.enrolments[lessonId];
            return typeof count === "number" ? count : 0;
        },

        async loadLessons() {
            try {
                const lessons = await this.apiFetch("/lessons");
                if (Array.isArray(lessons)) {
                    this.lessons = lessons.map((lesson) => ({ ...lesson }));
                    this.apiError = "";
                    await this.loadEnrolmentsForLessons(this.lessons);
                }
            } catch (error) {
                this.apiError = "Unable to load lessons from the API. Showing local lesson data.";
            }
        },

        async searchLessons() {
            const query = String(this.searchQuery || "").trim();
            try {
                const path = query ? `/lessons?search=${encodeURIComponent(query)}` : "/lessons";
                const lessons = await this.apiFetch(path);
                if (Array.isArray(lessons)) {
                    this.lessons = lessons.map((lesson) => ({ ...lesson }));
                    this.apiError = "";
                    await this.loadEnrolmentsForLessons(this.lessons);
                }
            } catch (error) {
                this.apiError = "Unable to search lessons right now. Showing the current lesson data.";
            }
        },

        async clearSearch() {
            this.searchQuery = "";
            await this.loadLessons();
        },

        async loadTeachers() {
            try {
                const teachers = await this.apiFetch("/teachers");
                if (Array.isArray(teachers)) {
                    this.teachers = teachers.map((teacher) => ({ ...teacher }));
                }
            } catch (error) {
                this.apiError = "Unable to load teachers from the API.";
            }
        },

        async loadTeacherLessons(teacherId) {
            this.selectedTeacherId = teacherId;
            this.currentView = "teacher-detail";
            this.teacherLessons = [];

            try {
                if (!this.teachers.length) {
                    await this.loadTeachers();
                }
                const lessons = await this.apiFetch(`/teachers/${encodeURIComponent(teacherId)}/lessons`);
                if (Array.isArray(lessons)) {
                    this.teacherLessons = lessons.map((lesson) => ({ ...lesson }));
                    await this.loadEnrolmentsForLessons(this.teacherLessons);
                }
            } catch (error) {
                this.apiError = "Unable to load lessons for the selected teacher.";
            }
        },

        async loadEnrolment(lessonId) {
            try {
                const data = await this.apiFetch(`/enrolment/${encodeURIComponent(lessonId)}`);
                const count = data && typeof data.count === "number" ? data.count : 0;
                this.enrolments = { ...this.enrolments, [lessonId]: count };
                return count;
            } catch (error) {
                if (this.enrolments[lessonId] === undefined) {
                    this.enrolments = { ...this.enrolments, [lessonId]: 0 };
                }
                return this.enrolments[lessonId];
            }
        },

        async loadEnrolmentsForLessons(lessons) {
            const ids = [...new Set((lessons || []).map((lesson) => lesson._id).filter(Boolean))];
            await Promise.all(ids.map((id) => this.loadEnrolment(id)));
        },

        async submitCheckout() {
            // Blocks Enter-key submits and accidental double clicks while a request is in flight.
            if (this.checkoutSubmitting) {
                return;
            }

            const name = String(this.checkoutForm.name).trim();
            const phone = String(this.checkoutForm.phone).trim();

            this.checkoutErrors.name = this.validateName(name)
                ? ""
                : "Enter a name using letters and spaces only.";
            this.checkoutErrors.phone = this.validatePhone(phone)
                ? ""
                : "Enter a phone number with 7 or 8 digits.";
            this.checkoutError = "";
            this.checkoutSuccess = false;

            if (this.checkoutErrors.name || this.checkoutErrors.phone) {
                return;
            }

            if (!this.cartItems.length) {
                this.checkoutError = "Add at least one lesson before confirming your booking.";
                return;
            }

            this.checkoutSubmitting = true;

            try {
                const items = this.cartItems.map((item) => ({
                    lessonId: item.lesson._id,
                    spaces: item.quantity
                }));

                await this.apiFetch("/orders", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ name, phone, items })
                });

                for (const item of this.cartItems) {
                    // value is the new remaining availability, not a deduction.
                    await this.apiFetch(`/lessons/${encodeURIComponent(item.lesson._id)}`, {
                        method: "PUT",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ field: "space", value: item.lesson.space })
                    });
                }

                this.checkoutSuccess = true;
                this.checkoutError = "";
                this.cart = [];
                this.checkoutForm.name = "";
                this.checkoutForm.phone = "";
            } catch (error) {
                this.checkoutSuccess = false;
                this.checkoutError = error && error.message
                    ? `Booking could not be completed: ${error.message}`
                    : "Booking could not be completed. Please try again.";
            } finally {
                this.checkoutSubmitting = false;
            }
        }
    },

    async mounted() {
        await this.loadLessons();
    }
}).mount("#app");
