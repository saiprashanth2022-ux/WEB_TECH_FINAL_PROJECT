let isSubmitting = false;
let currentUser = null;
let allItems = [];

// ==========================================
// AUTHENTICATION ELEMENTS
// ==========================================

const authSection = document.getElementById("authSection");
const loginCard = document.getElementById("loginCard");
const registerCard = document.getElementById("registerCard");

const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");

const loginMessage = document.getElementById("loginMessage");
const registerMessage = document.getElementById("registerMessage");

const userSection = document.getElementById("userSection");

const navLoginBtn = document.getElementById("navLoginBtn");
const navRegisterBtn = document.getElementById("navRegisterBtn");
const logoutBtn = document.getElementById("logoutBtn");

const studentDashboard = document.getElementById("studentDashboard");
const adminDashboard = document.getElementById("adminDashboard");

const studentDashboardLink = document.getElementById("studentDashboardLink");
const adminDashboardLink = document.getElementById("adminDashboardLink");

const portalContent = document.getElementById("portalContent");
const landingPage = document.getElementById("landingPage");
const backToHomeBtn = document.getElementById("backToHome");
const landingGetStartedBtn = document.getElementById("landingGetStarted");
const landingExploreBtn = document.getElementById("landingExplore");
const siteFooter = document.querySelector("footer");

// ==========================================
// COMMON API HELPER
// ==========================================

async function apiRequest(url, options = {}) {

    const response = await fetch(url, {
        ...options,
        credentials: "same-origin"
    });

    let result;

    try {
        result = await response.json();
    } catch {
        result = {};
    }

    if (!response.ok) {
        throw new Error(result.message || "Something went wrong.");
    }

    return result;
}

// ==========================================
// AUTHENTICATION HELPERS
// ==========================================

function showAuthMessage(element, message, success = false) {

    element.textContent = message;
    element.style.color = success ? "green" : "red";

}

function showLoginForm() {

    loginCard.hidden = false;
    registerCard.hidden = true;

    loginMessage.textContent = "";
    registerMessage.textContent = "";

    authSection.hidden = false;

    if (landingPage) landingPage.hidden = true;
    if (portalContent) portalContent.hidden = true;
    if (siteFooter) siteFooter.hidden = true;

    authSection.scrollIntoView({ behavior: "smooth", block: "start" });

}

function showRegisterForm() {

    loginCard.hidden = true;
    registerCard.hidden = false;

    loginMessage.textContent = "";
    registerMessage.textContent = "";

    authSection.hidden = false;

    if (landingPage) landingPage.hidden = true;
    if (portalContent) portalContent.hidden = true;
    if (siteFooter) siteFooter.hidden = true;

    authSection.scrollIntoView({ behavior: "smooth", block: "start" });

}

function showLandingPage() {

    authSection.hidden = true;
    loginCard.hidden = true;
    registerCard.hidden = true;

    if (landingPage) landingPage.hidden = false;
    if (portalContent) portalContent.hidden = true;
    if (siteFooter) siteFooter.hidden = true;

    if (landingPage) {
        landingPage.scrollIntoView({ behavior: "smooth", block: "start" });
    }

}

// ==========================================
// DASHBOARD NAVIGATION
// ==========================================

function hideDashboards() {

    studentDashboard.hidden = true;
    adminDashboard.hidden = true;

}

function openStudentDashboard() {

    if (!currentUser || currentUser.role !== "student") {
        return;
    }

    hideDashboards();

    studentDashboard.hidden = false;

    studentDashboard.scrollIntoView({ behavior: "smooth" });

    loadStudentDashboard();

}

function openAdminDashboard() {

    if (!currentUser || currentUser.role !== "admin") {
        return;
    }

    hideDashboards();

    adminDashboard.hidden = false;

    adminDashboard.scrollIntoView({ behavior: "smooth" });

    loadAdminDashboard();

}

studentDashboardLink.addEventListener("click", function(event) {
    event.preventDefault();
    openStudentDashboard();
});

adminDashboardLink.addEventListener("click", function(event) {
    event.preventDefault();
    openAdminDashboard();
});

// ==========================================
// UPDATE AUTHENTICATION INTERFACE
// ==========================================

function updateAuthenticationUI() {

    hideDashboards();

    // ------------------------------------------
    // PASSWORD RESET LINK TAKES PRIORITY
    // ------------------------------------------

    if (window.location.hash.startsWith("#reset-password")) {

        authSection.hidden = false;
        loginCard.hidden = true;
        registerCard.hidden = true;
        forgotPasswordCard.hidden = true;
        resetPasswordCard.hidden = false;

        userSection.hidden = true;

        if (landingPage) landingPage.hidden = true;
        if (portalContent) portalContent.hidden = true;
        if (siteFooter) siteFooter.hidden = true;

        navLoginBtn.hidden = false;
        navRegisterBtn.hidden = false;
        logoutBtn.hidden = true;

        studentDashboardLink.hidden = true;
        adminDashboardLink.hidden = true;

        return;

    }


    // ------------------------------------------
    // NORMAL AUTHENTICATION INTERFACE
    // ------------------------------------------

    if (currentUser) {

        authSection.hidden = true;
        loginCard.hidden = true;
        registerCard.hidden = true;
        userSection.hidden = false;

        if (landingPage) landingPage.hidden = true;
        if (portalContent) portalContent.hidden = false;
        if (siteFooter) siteFooter.hidden = false;

        document.getElementById("loggedInName").textContent =
            currentUser.name;

        document.getElementById("loggedInEmail").textContent =
            currentUser.email;

        document.getElementById("loggedInRole").textContent =
            currentUser.role;

        navLoginBtn.hidden = true;
        navRegisterBtn.hidden = true;
        logoutBtn.hidden = false;

        if (currentUser.role === "student") {

            studentDashboardLink.hidden = false;
            adminDashboardLink.hidden = true;

        } else if (currentUser.role === "admin") {

            studentDashboardLink.hidden = true;
            adminDashboardLink.hidden = false;

        }

    } else {

        authSection.hidden = true;
        loginCard.hidden = true;
        registerCard.hidden = true;
        userSection.hidden = true;

        navLoginBtn.hidden = false;
        navRegisterBtn.hidden = false;
        logoutBtn.hidden = true;

        studentDashboardLink.hidden = true;
        adminDashboardLink.hidden = true;

        showLandingPage();

    }

    loadItems();

}
        
// ==========================================
// AUTHENTICATION NAVIGATION
// ==========================================

document.getElementById("showRegister").addEventListener("click", function(event) {
    event.preventDefault();
    showRegisterForm();
});

document.getElementById("showLogin").addEventListener("click", function(event) {
    event.preventDefault();
    showLoginForm();
});

navLoginBtn.addEventListener("click", showLoginForm);
navRegisterBtn.addEventListener("click", showRegisterForm);

if (backToHomeBtn) {
    backToHomeBtn.addEventListener("click", showLandingPage);
}

if (landingGetStartedBtn) {
    landingGetStartedBtn.addEventListener("click", showRegisterForm);
}

if (landingExploreBtn) {
    landingExploreBtn.addEventListener("click", function() {
        const featureSection = document.querySelector(".landing-features");

        if (featureSection) {
            featureSection.scrollIntoView({ behavior: "smooth", block: "start" });
        }
    });
}
// ==========================================
// STUDENT REGISTRATION
// ==========================================

registerForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const submitButton = document.getElementById("registerSubmitBtn");

    const name = document.getElementById("registerName").value.trim();
    const email = document.getElementById("registerEmail").value.trim();
    const PRN = document.getElementById("registerPRN").value.trim();
    const phone = document.getElementById("registerPhone").value.trim();
    const password = document.getElementById("registerPassword").value;

    const genderInput = document.querySelector(
        'input[name="registerGender"]:checked'
    );

    const gender = genderInput ? genderInput.value : "";

    const year = document.getElementById("registerYear").value;
    const section = document.getElementById("registerSection").value.trim();

    const courseSelection = document.getElementById("registerCourse").value;

    const otherCourse = document.getElementById("registerOtherCourse").value.trim();

    const course = courseSelection === "Other"
        ? otherCourse
        : courseSelection;

    // Required field validation
    if (
        !name ||
        !email ||
        !PRN ||
        !phone ||
        !password ||
        !gender ||
        !year ||
        !section ||
        !course
    ) {
        showAuthMessage(registerMessage, "Please fill in all fields.");
        return;
    }

    // Email validation
    if (!email.toLowerCase().endsWith("@scds.saiuniversity.edu.in")) {
        showAuthMessage(
            registerMessage,
            "Please use your official SAI University email."
        );
        return;
    }

    // Phone validation
    if (!/^[6-9]\d{9}$/.test(phone)) {
        showAuthMessage(
            registerMessage,
            "Please enter a valid 10-digit Indian phone number."
        );
        return;
    }

    // Password validation
    if (password.length < 8) {
        showAuthMessage(
            registerMessage,
            "Password must contain at least 8 characters."
        );
        return;
    }

    // Year validation
    if (!["1", "2", "3", "4"].includes(year)) {
        showAuthMessage(
            registerMessage,
            "Please select a valid year of study."
        );
        return;
    }

    // Section validation
    if (!/^[1-9]\d*$/.test(section)) {
        showAuthMessage(
            registerMessage,
            "Please enter a valid section number."
        );
        return;
    }

    // Other course validation
    if (courseSelection === "Other" && !otherCourse) {
        showAuthMessage(
            registerMessage,
            "Please specify your course."
        );
        return;
    }

    submitButton.disabled = true;
    submitButton.textContent = "Creating Account...";

    try {

        const result = await apiRequest("/api/auth/register", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                name,
                email,
                PRN,
                phone,
                password,
                gender,
                year,
                section: Number(section),
                course
            })
        });

        registerForm.reset();

        // Hide Other course field after reset
        otherCourseContainer.hidden = true;
        registerOtherCourse.required = false;

        showAuthMessage(
            registerMessage,
            result.message || "Registration successful!",
            true
        );

        setTimeout(() => {

            showLoginForm();

            document.getElementById("loginEmail").value = email;

            showAuthMessage(
                loginMessage,
                "Registration successful! Please log in.",
                true
            );

        }, 1000);
F
    } catch (error) {

        showAuthMessage(registerMessage, error.message);

    } finally {

        submitButton.disabled = false;
        submitButton.textContent = "Create Account";

    }

});

// ==========================================
// LOGIN
// ==========================================

loginForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const submitButton = document.getElementById("loginSubmitBtn");

    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;

    if (!email || !password) {
        showAuthMessage(loginMessage, "Please enter your email and password.");
        return;
    }

    submitButton.disabled = true;
    submitButton.textContent = "Logging in...";

    try {

        const result = await apiRequest("/api/auth/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email,
                password
            })
        });

        currentUser = result.user;

        loginForm.reset();

        updateAuthenticationUI();

    } catch (error) {

        showAuthMessage(loginMessage, error.message);

    } finally {

        submitButton.disabled = false;
        submitButton.textContent = "Login";

    }

});

// ==========================================
// CHECK EXISTING LOGIN SESSION
// ==========================================

async function checkSession() {

    try {

        const result = await apiRequest("/api/auth/me");

        currentUser = result.user;

        updateAuthenticationUI();

    } catch (error) {

        currentUser = null;

        updateAuthenticationUI();

    }

}

// ==========================================
// LOGOUT
// ==========================================

logoutBtn.addEventListener("click", async function() {

    logoutBtn.disabled = true;
    logoutBtn.textContent = "Logging out...";

    try {

        await apiRequest("/api/auth/logout", {
            method: "POST"
        });

        currentUser = null;

        updateAuthenticationUI();

        document.getElementById("itemForm").reset();
        clearSelectedFile();

        document.getElementById("message").textContent = "";

        await loadItems();

    } catch (error) {

        alert(error.message);

    } finally {

        logoutBtn.disabled = false;
        logoutBtn.textContent = "Logout";

    }

});

// ==========================================
// STUDENT DASHBOARD
// ==========================================

async function loadStudentDashboard() {

    if (!currentUser || currentUser.role !== "student") {
        return;
    }

    const reportsList = document.getElementById("studentReportsList");
    const claimsList = document.getElementById("studentClaimsList");
    const receivedClaimsList = document.getElementById("studentReceivedClaimsList");

    reportsList.textContent = "Loading your reports...";
    claimsList.textContent = "Loading your claims...";

    if (receivedClaimsList) {
        receivedClaimsList.textContent = "Loading claims on your found items...";
    }

    try {

        const [reportsResult, claimsResult, receivedClaimsResult] = await Promise.all([
            apiRequest("/api/items/my-reports"),
            apiRequest("/api/claims/my-claims"),
            apiRequest("/api/claims/received-claims")
        ]);

        const reports = reportsResult.items || [];
        const claims = claimsResult.claims || [];
        const receivedClaims = receivedClaimsResult.claims || [];

        document.getElementById("studentReportCount").textContent =
            reports.length;

        document.getElementById("studentClaimCount").textContent =
            claims.length;

        document.getElementById("studentApprovedCount").textContent =
            claims.filter(claim => claim.status === "Approved").length;

        document.getElementById("studentPendingCount").textContent =
            claims.filter(claim => claim.status === "Pending").length;

        displayStudentReports(reports);
        displayStudentClaims(claims);
        displayReceivedClaims(receivedClaims, "studentReceivedClaimsList");

    } catch (error) {

        reportsList.textContent = "Unable to load reports: " + error.message;
        claimsList.textContent = "Unable to load claims: " + error.message;

        if (receivedClaimsList) {
            receivedClaimsList.textContent =
                "Unable to load received claims: " + error.message;
        }

    }

}

// ==========================================
// DISPLAY STUDENT REPORTS
// ==========================================

function displayStudentReports(reports) {

    const container = document.getElementById("studentReportsList");

    container.innerHTML = "";

    if (reports.length === 0) {

        container.textContent = "You haven't submitted any reports yet.";
        return;

    }

    reports.forEach(item => {

        const card = document.createElement("div");
        card.className = "dashboard-card";

        const title = document.createElement("h3");
        title.textContent = item.itemName;

        const type = document.createElement("p");
        type.textContent = "Type: " + item.type;

        const category = document.createElement("p");
        category.textContent = "Category: " + item.category;

        const location = document.createElement("p");
        location.textContent = "Location: " + item.location;

        const status = document.createElement("p");
        status.textContent = "Item Status: " + item.status;

        const moderation = document.createElement("p");
        moderation.textContent =
            "Admin Review: " + (item.moderationStatus || "Approved");

        card.append(title, type, category, location, status, moderation);

        if (item.rejectionReason) {

            const reason = document.createElement("p");
            reason.textContent = "Rejection Reason: " + item.rejectionReason;

            card.appendChild(reason);

        }

        container.appendChild(card);

    });

}

// ==========================================
// DISPLAY STUDENT CLAIMS
// ==========================================

function displayStudentClaims(claims) {

    const container = document.getElementById("studentClaimsList");

    container.innerHTML = "";

    if (claims.length === 0) {

        container.textContent = "You haven't submitted any claims yet.";
        return;

    }

    claims.forEach(claim => {

        const card = document.createElement("div");
        card.className = "dashboard-card";

        const title = document.createElement("h3");
        title.textContent =
            claim.item ? claim.item.itemName : "Item unavailable";

        const description = document.createElement("p");
        description.textContent =
            "Your explanation: " + claim.claimDescription;

        const status = document.createElement("p");
        status.textContent = "Claim Status: " + claim.status;

        card.append(title, description, status);

        if (claim.rejectionReason) {

            const reason = document.createElement("p");
            reason.textContent =
                "Rejection Reason: " + claim.rejectionReason;

            card.appendChild(reason);

        }

        if (claim.status === "Approved") {

            const actions = document.createElement("div");
            actions.className = "claim-actions";
            actions.textContent = "Loading contact and handover status...";

            card.appendChild(actions);

            loadStudentClaimActions(claim, actions);

        }

        container.appendChild(card);

    });

}

// ==========================================
// STUDENT CLAIM: CONTACT AND HANDOVER ACTIONS
// ==========================================

async function loadStudentClaimActions(claim, container) {

    container.innerHTML = "";

    try {

        const [contactStatus, handoverStatus] = await Promise.all([
            apiRequest(`/api/claims/${claim._id}/contact-status`),
            apiRequest(`/api/claims/${claim._id}/handover-status`)
        ]);

        const consentInfo = document.createElement("p");

        consentInfo.textContent =
            `Your consent: ${contactStatus.claimantConsent ? "Given" : "Not given"} | ` +
            `Finder consent: ${contactStatus.finderConsent ? "Given" : "Not given"}`;

        const consentButton = document.createElement("button");

        consentButton.textContent = contactStatus.claimantConsent
            ? "Withdraw Contact Consent"
            : "Share Contact";

        consentButton.addEventListener("click", () => {
            updateStudentContactConsent(
                claim._id,
                !contactStatus.claimantConsent
            );
        });

        container.append(consentInfo, consentButton);

        if (contactStatus.contactsShared) {

            const viewContactsButton = document.createElement("button");
            viewContactsButton.textContent = "View Contact Details";

            viewContactsButton.addEventListener("click", () => {
                viewClaimContacts(claim._id, container);
            });

            container.appendChild(viewContactsButton);

        } else {

            const waitingInfo = document.createElement("p");

            waitingInfo.textContent =
                "Contact details will be available after both parties give consent.";

            container.appendChild(waitingInfo);

        }

        const handoverInfo = document.createElement("p");

        handoverInfo.textContent =
            `Handover: You ${handoverStatus.claimantConfirmed ? "confirmed" : "not confirmed"}; ` +
            `finder ${handoverStatus.finderConfirmed ? "confirmed" : "not confirmed"}.`;

        container.appendChild(handoverInfo);

        if (handoverStatus.handoverCompleted) {

            const completed = document.createElement("p");
            completed.textContent = "Handover completed successfully.";

            container.appendChild(completed);

        } else if (
            contactStatus.contactsShared &&
            handoverStatus.itemStatus === "Open"
        ) {

            const handoverButton = document.createElement("button");

            handoverButton.textContent = handoverStatus.claimantConfirmed
                ? "Handover Confirmation Recorded"
                : "Confirm Handover";

            handoverButton.disabled = handoverStatus.claimantConfirmed;

            handoverButton.addEventListener("click", () => {
                confirmStudentHandover(claim._id);
            });

            container.appendChild(handoverButton);

        }

    } catch (error) {

        const errorMessage = document.createElement("p");
        errorMessage.textContent =
            "Unable to load claim actions: " + error.message;

        container.appendChild(errorMessage);

    }

}

// ==========================================
// STUDENT: GIVE OR WITHDRAW CONTACT CONSENT
// ==========================================

async function updateStudentContactConsent(claimId, consent) {

    const action = consent
        ? "share your contact details"
        : "withdraw contact consent";

    if (!confirm(`Are you sure you want to ${action}?`)) {
        return;
    }

    try {

        const result = await apiRequest(
            `/api/claims/${claimId}/contact-consent`,
            {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ consent })
            }
        );

        alert(result.message);

        await loadStudentDashboard();

    } catch (error) {

        alert(error.message);

    }

}


 // ==========================================
 // VIEW CONTACT DETAILS
 // ==========================================

async function viewClaimContacts(claimId, container) {

    try {

        const result = await apiRequest(
            `/api/claims/${claimId}/contacts`
        );

        let contactsSection =
            container.querySelector(".claim-contact-details");

        if (!contactsSection) {

            contactsSection = document.createElement("div");
            contactsSection.className = "claim-contact-details";

            container.appendChild(contactsSection);

        }

        contactsSection.innerHTML = "";

        const heading = document.createElement("h4");
        heading.textContent = "Contact Details";

        const item = document.createElement("p");
        item.textContent = "Item: " + result.item;

        const claimant = document.createElement("p");

        claimant.textContent =
            `Claimant: ${result.claimant.name} | ${result.claimant.email}` +
            (result.claimant.phone ? ` | Phone: ${result.claimant.phone}` : "") +
            (result.claimant.year ? ` | Year: ${result.claimant.year}` : "");

        const finder = document.createElement("p");

        finder.textContent =
            `Finder: ${result.finder.name} | ${result.finder.email}` +
            (result.finder.phone ? ` | Phone: ${result.finder.phone}` : "") +
            (result.finder.year ? ` | Year: ${result.finder.year}` : "");

        contactsSection.append(heading, item, claimant, finder);

    } catch (error) {

        alert(error.message);

    }

}


// ==========================================
// STUDENT: CONFIRM HANDOVER
// ==========================================

async function confirmStudentHandover(claimId) {

    if (!confirm("Confirm that you have received the item?")) {
        return;
    }

    try {

        const result = await apiRequest(
            `/api/claims/${claimId}/confirm-handover`,
            {
                method: "PATCH"
            }
        );

        alert(result.message);

        await loadStudentDashboard();

    } catch (error) {

        alert(error.message);

    }

}

// ==========================================
// ADMIN DASHBOARD
// ==========================================

async function loadAdminDashboard() {

    if (!currentUser || currentUser.role !== "admin") {
        return;
    }

    const reportsList = document.getElementById("adminPendingReportsList");
    const claimsList = document.getElementById("adminPendingClaimsList");
    const receivedClaimsList = document.getElementById("adminReceivedClaimsList");

    reportsList.textContent = "Loading pending reports...";
    claimsList.textContent = "Loading pending claims...";

    if (receivedClaimsList) {
        receivedClaimsList.textContent = "Loading claims on your found items...";
    }

    try {

        const [reportsResult, claimsResult, receivedClaimsResult] = await Promise.all([
            apiRequest("/api/items/admin/pending"),
            apiRequest("/api/claims/admin/pending"),
            apiRequest("/api/claims/received-claims")
        ]);

        const reports = reportsResult.items || [];
        const claims = claimsResult.claims || [];
        const receivedClaims = receivedClaimsResult.claims || [];

        document.getElementById("adminPendingReportCount").textContent =
            reports.length;

        document.getElementById("adminPendingClaimCount").textContent =
            claims.length;

        displayAdminPendingReports(reports);
        displayAdminPendingClaims(claims);
        displayReceivedClaims(receivedClaims, "adminReceivedClaimsList");

    } catch (error) {

        reportsList.textContent =
            "Unable to load pending reports: " + error.message;

        claimsList.textContent =
            "Unable to load pending claims: " + error.message;

        if (receivedClaimsList) {
            receivedClaimsList.textContent =
                "Unable to load received claims: " + error.message;
        }

    }

}

// ==========================================
// DISPLAY CLAIMS RECEIVED FOR YOUR FOUND ITEMS
// ==========================================

function displayReceivedClaims(claims, containerId) {

    const container = document.getElementById(containerId);

    if (!container) {
        return;
    }

    container.innerHTML = "";

    if (!claims || claims.length === 0) {
        container.textContent = "No one has claimed your found items yet.";
        return;
    }

    claims.forEach(claim => {

        const card = document.createElement("div");
        card.className = "dashboard-card";

        const title = document.createElement("h3");
        title.textContent = claim.item?.itemName || "Item unavailable";

        const claimant = document.createElement("p");
        claimant.textContent =
            "Claimant: " + (claim.claimedBy?.name || "Unknown");

        const email = document.createElement("p");
        email.textContent =
            "Email: " + (claim.claimedBy?.email || "Unavailable");

        const prn = document.createElement("p");
        prn.textContent =
            "PRN: " + (claim.claimedBy?.PRN || "Unavailable");

        const explanation = document.createElement("p");
        explanation.textContent =
            "Claim Explanation: " + (claim.claimDescription || "Not provided");

        const status = document.createElement("p");
        status.textContent = "Claim Status: " + claim.status;

        const itemStatus = document.createElement("p");
        itemStatus.textContent =
            "Item Status: " + (claim.item?.status || "Unavailable");

        card.append(
            title,
            claimant,
            email,
            prn,
            explanation,
            status,
            itemStatus
        );

        if (claim.proofImage) {

            const proof = document.createElement("img");
            proof.src = claim.proofImage;
            proof.alt = "Claim proof";
            proof.className = "item-image";

            proof.onerror = function() {
                proof.hidden = true;
            };

            card.appendChild(proof);

        }

        if (claim.rejectionReason) {

            const reason = document.createElement("p");
            reason.textContent = "Rejection Reason: " + claim.rejectionReason;

            card.appendChild(reason);

        }

        if (claim.status === "Approved") {

            const actions = document.createElement("div");
            actions.className = "claim-actions";
            actions.textContent = "Loading contact and handover status...";

            card.appendChild(actions);

            loadFinderClaimActions(claim, actions);

        }

        container.appendChild(card);

    });

}

// ==========================================
// FINDER: CONTACT AND HANDOVER ACTIONS
// ==========================================

async function loadFinderClaimActions(claim, container) {

    container.innerHTML = "";

    try {

        const [contactStatus, handoverStatus] = await Promise.all([
            apiRequest(`/api/claims/${claim._id}/contact-status`),
            apiRequest(`/api/claims/${claim._id}/handover-status`)
        ]);

        const consentInfo = document.createElement("p");

        consentInfo.textContent =
            `Your consent: ${contactStatus.finderConsent ? "Given" : "Not given"} | ` +
            `Claimant consent: ${contactStatus.claimantConsent ? "Given" : "Not given"}`;

        const consentButton = document.createElement("button");

        consentButton.textContent = contactStatus.finderConsent
            ? "Withdraw Contact Consent"
            : "Share Contact";

        consentButton.addEventListener("click", () => {
            updateFinderContactConsent(
                claim._id,
                !contactStatus.finderConsent
            );
        });

        container.append(consentInfo, consentButton);

        if (contactStatus.contactsShared) {

            const viewContactsButton = document.createElement("button");
            viewContactsButton.textContent = "View Contact Details";

            viewContactsButton.addEventListener("click", () => {
                viewClaimContacts(claim._id, container);
            });

            container.appendChild(viewContactsButton);

        } else {

            const waitingInfo = document.createElement("p");

            waitingInfo.textContent =
                "Contact details will be available after both parties give consent.";

            container.appendChild(waitingInfo);

        }

        const handoverInfo = document.createElement("p");

        handoverInfo.textContent =
            `Handover: You ${handoverStatus.finderConfirmed ? "confirmed" : "not confirmed"}; ` +
            `claimant ${handoverStatus.claimantConfirmed ? "confirmed" : "not confirmed"}.`;

        container.appendChild(handoverInfo);

        if (handoverStatus.handoverCompleted) {

            const completed = document.createElement("p");
            completed.textContent = "Handover completed successfully.";

            container.appendChild(completed);

        } else if (
            contactStatus.contactsShared &&
            handoverStatus.itemStatus === "Open"
        ) {

            const handoverButton = document.createElement("button");

            handoverButton.textContent = handoverStatus.finderConfirmed
                ? "Handover Confirmation Recorded"
                : "Confirm Handover";

            handoverButton.disabled = handoverStatus.finderConfirmed;

            handoverButton.addEventListener("click", () => {
                confirmFinderHandover(claim._id);
            });

            container.appendChild(handoverButton);

        }

    } catch (error) {

        const errorMessage = document.createElement("p");
        errorMessage.textContent =
            "Unable to load claim actions: " + error.message;

        container.appendChild(errorMessage);

    }

}

// ==========================================
// FINDER: GIVE OR WITHDRAW CONTACT CONSENT
// ==========================================

async function updateFinderContactConsent(claimId, consent) {

    const action = consent
        ? "share your contact details"
        : "withdraw contact consent";

    if (!confirm(`Are you sure you want to ${action}?`)) {
        return;
    }

    try {

        const result = await apiRequest(
            `/api/claims/${claimId}/contact-consent`,
            {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ consent })
            }
        );

        alert(result.message);

        await refreshCurrentDashboard();

    } catch (error) {

        alert(error.message);

    }

}

// ==========================================
// FINDER: CONFIRM HANDOVER
// ==========================================

async function confirmFinderHandover(claimId) {

    if (!confirm("Confirm that you have handed over the item to the claimant?")) {
        return;
    }

    try {

        const result = await apiRequest(
            `/api/claims/${claimId}/confirm-handover`,
            {
                method: "PATCH"
            }
        );

        alert(result.message);

        await refreshCurrentDashboard();
        await loadItems();

    } catch (error) {

        alert(error.message);

    }

}

// ==========================================
// REFRESH CURRENT DASHBOARD
// ==========================================

async function refreshCurrentDashboard() {

    if (currentUser?.role === "student") {
        await loadStudentDashboard();
    } else if (currentUser?.role === "admin") {
        await loadAdminDashboard();
    }

}

// ==========================================
// DISPLAY PENDING FOUND REPORTS
// ==========================================

function displayAdminPendingReports(reports) {

    const container = document.getElementById("adminPendingReportsList");

    container.innerHTML = "";

    if (reports.length === 0) {

        container.textContent = "There are no pending Found reports.";
        return;

    }

    reports.forEach(item => {

        const card = document.createElement("div");
        card.className = "dashboard-card";

        const title = document.createElement("h3");
        title.textContent = item.itemName;

        const description = document.createElement("p");
        description.textContent = item.description;

        const category = document.createElement("p");
        category.textContent = "Category: " + item.category;

        const location = document.createElement("p");
        location.textContent = "Location: " + item.location;

        const reporter = document.createElement("p");
        reporter.textContent =
            "Reported by: " + (item.reportedBy?.name || "Unknown");

        const email = document.createElement("p");
        email.textContent =
            "Reporter Email: " + (item.reportedBy?.email || "Unavailable");

        card.append(title, description, category, location, reporter, email);

        if (item.image) {

            const image = document.createElement("img");

            image.src = item.image;
            image.alt = item.itemName;
            image.className = "item-image";

            image.onerror = function() {
                image.hidden = true;
            };

            card.insertBefore(image, title);

        }

        const approveButton = document.createElement("button");
        approveButton.textContent = "Approve";

        approveButton.addEventListener("click", () => {
            approveFoundReport(item._id);
        });

        const rejectButton = document.createElement("button");
        rejectButton.textContent = "Reject";

        rejectButton.addEventListener("click", () => {
            rejectFoundReport(item._id);
        });

        card.append(approveButton, rejectButton);

        container.appendChild(card);

    });

}

// ==========================================
// ADMIN: APPROVE FOUND REPORT
// ==========================================

async function approveFoundReport(itemId) {

    if (!confirm("Are you sure you want to approve this Found report?")) {
        return;
    }

    try {

        const result = await apiRequest(
            `/api/items/admin/${itemId}/approve`,
            {
                method: "PATCH"
            }
        );

        alert(result.message);

        await loadAdminDashboard();
        await loadItems();

    } catch (error) {

        alert(error.message);

    }

}

// ==========================================
// ADMIN: REJECT FOUND REPORT
// ==========================================

async function rejectFoundReport(itemId) {

    const reason = prompt("Enter the reason for rejecting this report:");

    if (!reason || !reason.trim()) {
        alert("A rejection reason is required.");
        return;
    }

    try {

        const result = await apiRequest(
            `/api/items/admin/${itemId}/reject`,
            {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    reason: reason.trim()
                })
            }
        );

        alert(result.message);

        await loadAdminDashboard();

    } catch (error) {

        alert(error.message);

    }

}

// ==========================================
// DISPLAY PENDING CLAIMS
// ==========================================

function displayAdminPendingClaims(claims) {

    const container = document.getElementById("adminPendingClaimsList");

    container.innerHTML = "";

    if (claims.length === 0) {

        container.textContent = "There are no pending claims.";
        return;

    }

    claims.forEach(claim => {

        const card = document.createElement("div");
        card.className = "dashboard-card";

        const title = document.createElement("h3");
        title.textContent =
            claim.item ? claim.item.itemName : "Item unavailable";

        const claimant = document.createElement("p");
        claimant.textContent =
            "Claimant: " + (claim.claimedBy?.name || "Unknown");

        const email = document.createElement("p");
        email.textContent =
            "Email: " + (claim.claimedBy?.email || "Unavailable");

        const prn = document.createElement("p");
        prn.textContent =
            "PRN: " + (claim.claimedBy?.PRN || "Unavailable");

        const explanation = document.createElement("p");
        explanation.textContent =
            "Claim Explanation: " + claim.claimDescription;

        card.append(title, claimant, email, prn, explanation);

        if (claim.proofImage) {

            const proof = document.createElement("img");

            proof.src = claim.proofImage;
            proof.alt = "Claim proof";
            proof.className = "item-image";

            proof.onerror = function() {
                proof.hidden = true;
            };

            card.appendChild(proof);

        }

        const approveButton = document.createElement("button");
        approveButton.textContent = "Approve Claim";

        approveButton.addEventListener("click", () => {
            approveClaim(claim._id);
        });

        const rejectButton = document.createElement("button");
        rejectButton.textContent = "Reject Claim";

        rejectButton.addEventListener("click", () => {
            rejectClaim(claim._id);
        });

        card.append(approveButton, rejectButton);

        container.appendChild(card);

    });

}

// ==========================================
// ADMIN: APPROVE CLAIM
// ==========================================

async function approveClaim(claimId) {

    if (!confirm("Are you sure you want to approve this claim?")) {
        return;
    }

    try {

        const result = await apiRequest(
            `/api/claims/admin/${claimId}/approve`,
            {
                method: "PATCH"
            }
        );

        alert(result.message);

        await loadAdminDashboard();

    } catch (error) {

        alert(error.message);

    }

}

// ==========================================
// ADMIN: REJECT CLAIM
// ==========================================

async function rejectClaim(claimId) {

    const reason = prompt("Enter the reason for rejecting this claim:");

    if (!reason || !reason.trim()) {
        alert("A rejection reason is required.");
        return;
    }

    try {

        const result = await apiRequest(
            `/api/claims/admin/${claimId}/reject`,
            {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    reason: reason.trim()
                })
            }
        );

        alert(result.message);

        await loadAdminDashboard();

    } catch (error) {

        alert(error.message);

    }

}

// ==========================================
// REPORT FORM
// ==========================================

function showForm(type) {

    if (!currentUser) {

        alert("Please log in before reporting an item.");

        showLoginForm();
        return;

    }

    const reportForm = document.getElementById("reportForm");

    reportForm.hidden = false;

    document.getElementById("formTitle").innerText =
        "Report " + type + " Item";

    document.getElementById("type").value = type;

    reportForm.scrollIntoView({ behavior: "smooth" });

}

// ==========================================
// IMAGE UPLOAD
// ==========================================

const itemForm = document.getElementById("itemForm");

const imageInput = document.getElementById("image");
const removeFile = document.getElementById("removeFile");

imageInput.addEventListener("change", function() {

    removeFile.hidden = imageInput.files.length === 0;

});

function clearSelectedFile() {

    imageInput.value = "";
    removeFile.hidden = true;

}

removeFile.addEventListener("click", clearSelectedFile);

removeFile.addEventListener("keydown", function(event) {

    if (event.key === "Enter" || event.key === " ") {

        event.preventDefault();
        clearSelectedFile();

    }

});

// ==========================================
// SUBMIT LOST OR FOUND REPORT
// ==========================================

itemForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    if (!currentUser) {

        alert("Please log in before reporting an item.");
        showLoginForm();
        return;

    }

    if (isSubmitting) {
        return;
    }

    const message = document.getElementById("message");
    const submitButton = itemForm.querySelector('button[type="submit"]');

    const itemName = document.getElementById("itemName").value.trim();
    const category = document.getElementById("category").value;
    const description = document.getElementById("description").value.trim();
    const location = document.getElementById("location").value.trim();
    const date = document.getElementById("date").value;
    const type = document.getElementById("type").value;

    const imageFile = imageInput.files[0];

    message.style.color = "red";
    message.innerText = "";

    if (!itemName || !category || !description || !location || !date) {

        message.innerText = "Please fill in all required fields.";
        return;

    }

    if (!type) {

        message.innerText = "Please select Lost or Found.";
        return;

    }

    if (imageFile) {

        const allowedTypes = ["image/jpeg", "image/png"];

        if (!allowedTypes.includes(imageFile.type)) {

            message.innerText = "Please upload only JPG or PNG images.";
            return;

        }

        if (imageFile.size > 5 * 1024 * 1024) {

            message.innerText = "Image size must be less than 5 MB.";
            return;

        }

    }

    const formData = new FormData();

    formData.append("type", type);
    formData.append("itemName", itemName);
    formData.append("category", category);
    formData.append("description", description);
    formData.append("location", location);
    formData.append("date", date);

    if (imageFile) {
        formData.append("image", imageFile);
    }

    isSubmitting = true;
    submitButton.disabled = true;
    submitButton.innerText = "Submitting...";

    try {

        const response = await fetch("/api/items", {
            method: "POST",
            body: formData,
            credentials: "same-origin"
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Unable to submit report.");
        }

        itemForm.reset();
        clearSelectedFile();

        document.getElementById("type").value = type;

        message.style.color = "green";

        message.innerText = type === "Found"
            ? "Found item submitted! Waiting for admin approval."
            : "Lost item reported successfully!";

        await loadItems();

        if (currentUser.role === "student") {
            await loadStudentDashboard();
        } else if (currentUser.role === "admin") {
            await loadAdminDashboard();
        }

    } catch (error) {

        message.style.color = "red";
        message.innerText = error.message;

    } finally {

        isSubmitting = false;
        submitButton.disabled = false;
        submitButton.innerText = "Submit Report";

    }

});

// ==========================================
// CLAIM ITEM FORM
// ==========================================

function openClaimForm(item, card) {

    if (!currentUser) {

        alert("Please log in before claiming an item.");
        showLoginForm();
        return;

    }

    if (item.type !== "Found" || item.status !== "Open") {
        alert("This item is not currently available for claiming.");
        return;
    }

    const reporterId =
        item.reportedBy?._id ||
        item.reportedBy?.id ||
        item.reportedBy;

    const currentUserId = currentUser._id || currentUser.id;

    if (
        reporterId &&
        currentUserId &&
        String(reporterId) === String(currentUserId)
    ) {
        alert("You cannot claim an item that you reported yourself.");
        return;
    }

    if (card.querySelector(".claim-form")) {
        card.querySelector(".claim-form").remove();
        return;
    }

    const form = document.createElement("form");
    form.className = "claim-form";

    const heading = document.createElement("h3");
    heading.textContent = "Claim This Item";

    const explanationLabel = document.createElement("label");
    explanationLabel.textContent = "Explain why this item belongs to you";

    const explanationInput = document.createElement("textarea");
    explanationInput.name = "claimDescription";
    explanationInput.placeholder =
        "Describe identifying details that prove this item belongs to you...";
    explanationInput.required = true;
    explanationInput.minLength = 10;

    const proofLabel = document.createElement("label");
    proofLabel.textContent = "Upload Proof Image (Optional)";

    const proofInput = document.createElement("input");
    proofInput.type = "file";
    proofInput.name = "proofImage";
    proofInput.accept = ".jpg,.jpeg,.png,image/jpeg,image/png";

    const message = document.createElement("p");
    message.className = "claim-message";

    const submitButton = document.createElement("button");
    submitButton.type = "submit";
    submitButton.textContent = "Submit Claim";

    const cancelButton = document.createElement("button");
    cancelButton.type = "button";
    cancelButton.textContent = "Cancel";

    cancelButton.addEventListener("click", function() {
        form.remove();
    });

    form.append(
        heading,
        explanationLabel,
        explanationInput,
        proofLabel,
        proofInput,
        message,
        submitButton,
        cancelButton
    );

    card.appendChild(form);

    form.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

    form.addEventListener("submit", async function(event) {

        event.preventDefault();

        if (isSubmitting) {
            return;
        }

        const explanation = explanationInput.value.trim();
        const proofFile = proofInput.files[0];

        if (explanation.length < 10) {

            message.style.color = "red";
            message.textContent =
                "Please provide at least 10 characters explaining your ownership.";

            return;

        }

        if (proofFile) {

            const allowedTypes = ["image/jpeg", "image/png"];

            if (!allowedTypes.includes(proofFile.type)) {

                message.style.color = "red";
                message.textContent = "Only JPG and PNG proof images are allowed.";

                return;

            }

            if (proofFile.size > 5 * 1024 * 1024) {

                message.style.color = "red";
                message.textContent = "Proof image must be smaller than 5 MB.";

                return;

            }

        }

        const formData = new FormData();

        formData.append("itemId", item._id);
        formData.append("claimDescription", explanation);

        if (proofFile) {
            formData.append("proofImage", proofFile);
        }

        isSubmitting = true;
        submitButton.disabled = true;
        submitButton.textContent = "Submitting...";

        try {

            const response = await fetch("/api/claims", {
                method: "POST",
                body: formData,
                credentials: "same-origin"
            });

            let result;

            try {
                result = await response.json();
            } catch {
                result = {};
            }

            if (!response.ok) {
                throw new Error(result.message || "Unable to submit claim.");
            }

            message.style.color = "green";
            message.textContent =
                result.message || "Your claim has been submitted successfully.";

            submitButton.textContent = "Claim Submitted";

            explanationInput.disabled = true;
            proofInput.disabled = true;
            cancelButton.disabled = true;

            await loadItems();

            if (currentUser.role === "student") {
                await loadStudentDashboard();
            }

        } catch (error) {

            message.style.color = "red";
            message.textContent = error.message;

            submitButton.disabled = false;
            submitButton.textContent = "Submit Claim";

        } finally {

            isSubmitting = false;

        }

    });

}

// ==========================================
// LOAD PUBLIC ITEMS
// ==========================================

async function loadItems() {

    try {

        const response = await fetch("/api/items", {
            credentials: "same-origin"
        });

        const items = await response.json();

        if (!response.ok) {
            throw new Error(items.message || "Unable to load items.");
        }

        allItems = Array.isArray(items) ? items : items.items || [];

        filterItems();

    } catch (error) {

        console.error("Item loading error:", error.message);

    }

}

// ==========================================
// DISPLAY LOST AND FOUND ITEMS
// ==========================================

function displayItems(items) {

    const lostList = document.getElementById("lostList");
    const foundList = document.getElementById("foundList");

    lostList.innerHTML = "";
    foundList.innerHTML = "";

    let lostCount = 0;
    let foundCount = 0;

    items.forEach(item => {

        const card = document.createElement("div");
        card.className = "item-card";

        const name = document.createElement("h3");
        name.textContent = item.itemName;

        if (item.image) {

            const image = document.createElement("img");

            image.src = item.image;
            image.alt = item.itemName;
            image.className = "item-image";

            image.onerror = function() {
                image.hidden = true;
            };

            card.appendChild(image);

        }

        const category = document.createElement("p");
        category.textContent = "Category: " + item.category;

        const description = document.createElement("p");
        description.textContent = item.description;

        const location = document.createElement("p");
        location.textContent = "Location: " + item.location;

        const date = document.createElement("p");
        date.textContent = "Date: " + String(item.date).substring(0, 10);

        const status = document.createElement("p");
        status.textContent = "Status: " + item.status;

        card.append(name, category, description, location, date, status);

        if (item.type === "Lost") {

            lostList.appendChild(card);
            lostCount++;

        } else if (item.type === "Found") {

            if (item.status === "Open" && currentUser) {

                const claimButton = document.createElement("button");
                claimButton.type = "button";
                claimButton.textContent = "Claim Item";

                claimButton.addEventListener("click", function() {
                    openClaimForm(item, card);
                });

                card.appendChild(claimButton);

            } else if (item.status !== "Open") {

                const unavailableMessage = document.createElement("p");
                unavailableMessage.textContent = "This item is no longer available.";
                card.appendChild(unavailableMessage);

            } else {

                const loginMessage = document.createElement("p");
                loginMessage.textContent = "Log in to claim this item.";
                card.appendChild(loginMessage);

            }

            foundList.appendChild(card);
            foundCount++;

        }

    });

    if (lostCount === 0) {
        lostList.innerHTML = "<p>No lost items found.</p>";
    }

    if (foundCount === 0) {
        foundList.innerHTML = "<p>No found items found.</p>";
    }

}

// ==========================================
// SEARCH AND FILTER ITEMS
// ==========================================

function filterItems() {

    const search =
        document.getElementById("searchInput").value.toLowerCase();

    const category =
        document.getElementById("categoryFilter").value;

    const location =
        document.getElementById("locationFilter").value.toLowerCase();

    const filteredItems = allItems.filter(item => {

        const matchesName =
            item.itemName.toLowerCase().includes(search);

        const matchesCategory =
            category === "" || item.category === category;

        const matchesLocation =
            item.location.toLowerCase().includes(location);

        return matchesName && matchesCategory && matchesLocation;

    });

    displayItems(filteredItems);

}

document.getElementById("searchInput").addEventListener("input", filterItems);

document.getElementById("categoryFilter").addEventListener("change", filterItems);

document.getElementById("locationFilter").addEventListener("input", filterItems);

// ==========================================
// CLEAR FILTERS
// ==========================================

document.getElementById("clearFilters").addEventListener("click", function() {

    document.getElementById("searchInput").value = "";
    document.getElementById("categoryFilter").value = "";
    document.getElementById("locationFilter").value = "";

    displayItems(allItems);

});

// ==========================================
// INITIALIZE APPLICATION
// ==========================================

async function initializeApp() {

    await checkSession();
    await loadItems();

}

initializeApp();

// ==========================================
// PROFILE BUTTON
// ==========================================

const profileBtn = document.getElementById("profileBtn");
const profileDialog = document.getElementById("profileDialog");

profileBtn.addEventListener("click", function() {

    if (!currentUser) {
        return;
    }

    document.getElementById("profileName").textContent =
        currentUser.name || "Not available";

    document.getElementById("profileEmail").textContent =
        currentUser.email || "Not available";

    document.getElementById("profilePRN").textContent =
        currentUser.PRN || "Not available";

    document.getElementById("profilePhone").textContent =
        currentUser.phone || "Not added";

    document.getElementById("profileGender").textContent =
        currentUser.gender || "Not available";

    document.getElementById("profileYear").textContent =
        currentUser.year ? `${currentUser.year}${currentUser.year == 1 ? "st" : currentUser.year == 2 ? "nd" : currentUser.year == 3 ? "rd" : "th"} Year` : "Not available";

    document.getElementById("profileSection").textContent =
        currentUser.section || "Not available";

    document.getElementById("profileCourse").textContent =
        currentUser.course || "Not available";

    document.getElementById("profileRole").textContent =
        currentUser.role || "Student";

    profileDialog.showModal();

});

// ==========================================
// LOGIN PASSWORD VISIBILITY TOGGLE
// ==========================================

const toggleLoginPassword = document.getElementById("toggleLoginPassword");
const loginPasswordInput = document.getElementById("loginPassword");

if (toggleLoginPassword && loginPasswordInput) {

    toggleLoginPassword.addEventListener("click", function () {

        const isPasswordHidden = loginPasswordInput.type === "password";

        loginPasswordInput.type = isPasswordHidden ? "text" : "password";

        toggleLoginPassword.setAttribute(
            "aria-label",
            isPasswordHidden ? "Hide password" : "Show password"
        );

        toggleLoginPassword.setAttribute(
            "title",
            isPasswordHidden ? "Hide password" : "Show password"
        );

        if (isPasswordHidden) {

            // Eye-slash icon
            toggleLoginPassword.innerHTML = `
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                >
                    <path d="M3 3l18 18"/>
                    <path d="M10.58 10.58a3 3 0 004.24 4.24"/>
                    <path d="M9.88 5.09A10.78 10.78 0 0112 5c6.5 0 10 7 10 7a13.4 13.4 0 01-4.2 4.6"/>
                    <path d="M6.61 6.61A13.4 13.4 0 002 12s3.5 7 10 7a10.8 10.8 0 003.21-.49"/>
                </svg>
            `;

        } else {

            // Normal eye icon
            toggleLoginPassword.innerHTML = `
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                >
                    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/>
                    <circle cx="12" cy="12" r="3"/>
                </svg>
            `;

        }

    });

}


 // ==========================================
 // EDIT PROFILE FUNCTIONALITY
 // ==========================================

const editProfileBtn = document.getElementById("editProfileBtn");
const editProfileForm = document.getElementById("editProfileForm");
const profileView = document.getElementById("profileView");
const cancelProfileEditBtn = document.getElementById("cancelProfileEditBtn");
const profileCloseBtn = document.getElementById("profileCloseBtn");

const editProfileName = document.getElementById("editProfileName");
const editProfilePhone = document.getElementById("editProfilePhone");
const editProfileYear = document.getElementById("editProfileYear");
const editProfileSection = document.getElementById("editProfileSection");
const editProfileCourse = document.getElementById("editProfileCourse");

const editOtherCourseContainer = document.getElementById("editOtherCourseContainer");
const editProfileOtherCourse = document.getElementById("editProfileOtherCourse");

const editProfileMessage = document.getElementById("editProfileMessage");
const saveProfileBtn = document.getElementById("saveProfileBtn");


// ==========================================
// OTHER COURSE TOGGLE - EDIT PROFILE
// ==========================================

if (editProfileCourse && editOtherCourseContainer) {

    editProfileCourse.addEventListener("change", function() {

        if (editProfileCourse.value === "Other") {

            editOtherCourseContainer.hidden = false;
            editProfileOtherCourse.required = true;

        } else {

            editOtherCourseContainer.hidden = true;
            editProfileOtherCourse.required = false;
            editProfileOtherCourse.value = "";

        }

    });

}


// ==========================================
// OPEN EDIT FORM
// ==========================================

if (editProfileBtn) {

    editProfileBtn.addEventListener("click", function() {

        if (!currentUser) {
            return;
        }

        editProfileName.value = currentUser.name || "";
        editProfilePhone.value = currentUser.phone || "";
        editProfileYear.value = currentUser.year || "";
        editProfileSection.value = currentUser.section || "";

        // Set gender
        const genderRadio = document.querySelector(
            `input[name="editProfileGender"][value="${currentUser.gender || ""}"]`
        );

        document.querySelectorAll('input[name="editProfileGender"]').forEach(radio => {
            radio.checked = false;
        });

        if (genderRadio) {
            genderRadio.checked = true;
        }

        // Set course
        const predefinedCourses = [
            "CDS",
            "AIHS",
            "AI",
            "LAW",
            "BUSINESS",
            "ARTS AND SCIENCE"
        ];

        if (predefinedCourses.includes(currentUser.course)) {

            editProfileCourse.value = currentUser.course;
            editOtherCourseContainer.hidden = true;
            editProfileOtherCourse.value = "";
            editProfileOtherCourse.required = false;

        } else {

            editProfileCourse.value = "Other";
            editOtherCourseContainer.hidden = false;
            editProfileOtherCourse.value = currentUser.course || "";
            editProfileOtherCourse.required = true;

        }

        editProfileMessage.textContent = "";
        editProfileMessage.className = "auth-message";

        profileView.style.display = "none";
        editProfileForm.style.display = "block";
        profileCloseBtn.style.display = "none";

    });

}


// ==========================================
// CANCEL EDITING
// ==========================================

if (cancelProfileEditBtn) {

    cancelProfileEditBtn.addEventListener("click", function() {

        editProfileForm.style.display = "none";
        profileView.style.display = "block";
        profileCloseBtn.style.display = "block";

        editProfileMessage.textContent = "";
        editProfileForm.reset();

        editOtherCourseContainer.hidden = true;

    });

}


// ==========================================
// SAVE PROFILE
// ==========================================

if (editProfileForm) {

    editProfileForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const name = editProfileName.value.trim();
        const phone = editProfilePhone.value.trim();
        const gender = document.querySelector(
            'input[name="editProfileGender"]:checked'
        )?.value;

        const year = Number(editProfileYear.value);
        const section = Number(editProfileSection.value);

        const courseSelection = editProfileCourse.value;
        const otherCourse = editProfileOtherCourse.value.trim();

        const course = courseSelection === "Other"
            ? otherCourse
            : courseSelection;


        // VALIDATION

        if (!name || !phone || !gender || !year || !section || !course) {

            editProfileMessage.textContent =
                "Please fill in all fields.";

            editProfileMessage.className = "auth-message error";

            return;
        }

        if (!/^[6-9]\d{9}$/.test(phone)) {

            editProfileMessage.textContent =
                "Please enter a valid 10-digit Indian phone number.";

            editProfileMessage.className = "auth-message error";

            return;
        }

        if (!Number.isInteger(section) || section < 1) {

            editProfileMessage.textContent =
                "Please enter a valid section number.";

            editProfileMessage.className = "auth-message error";

            return;
        }

        if (year < 1 || year > 4) {

            editProfileMessage.textContent =
                "Please select a valid year.";

            editProfileMessage.className = "auth-message error";

            return;
        }


        // LOADING STATE

        saveProfileBtn.disabled = true;
        saveProfileBtn.textContent = "Saving...";

        editProfileMessage.textContent = "";


        try {

            const result = await apiRequest("/api/auth/profile", {

                method: "PUT",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    name,
                    phone,
                    gender,
                    year,
                    section,
                    course
                })

            });


            // UPDATE CURRENT USER

            currentUser = result.user;


            // REFRESH PROFILE DISPLAY

            document.getElementById("profileName").textContent =
                currentUser.name || "Not available";

            document.getElementById("profileEmail").textContent =
                currentUser.email || "Not available";

            document.getElementById("profilePRN").textContent =
                currentUser.PRN || "Not available";

            document.getElementById("profilePhone").textContent =
                currentUser.phone || "Not available";

            document.getElementById("profileGender").textContent =
                currentUser.gender || "Not available";

            document.getElementById("profileYear").textContent =
                currentUser.year
                ? `${currentUser.year}${currentUser.year == 1 ? "st" : currentUser.year == 2 ? "nd" : currentUser.year == 3 ? "rd" : "th"} Year`
                : "Not available";

            document.getElementById("profileSection").textContent =
                currentUser.section || "Not available";

            document.getElementById("profileCourse").textContent =
                currentUser.course || "Not available";

            document.getElementById("profileRole").textContent =
                currentUser.role || "Student";


            // RETURN TO PROFILE VIEW

            editProfileForm.style.display = "none";
            profileView.style.display = "block";
            profileCloseBtn.style.display = "block";

            editProfileForm.reset();
            editOtherCourseContainer.hidden = true;


        } catch (error) {

            editProfileMessage.textContent =
                error.message || "Unable to update profile.";

            editProfileMessage.className = "auth-message error";


        } finally {

            saveProfileBtn.disabled = false;
            saveProfileBtn.textContent = "Save Changes";

        }

    });

}

// ==========================================
// REGISTRATION PASSWORD VISIBILITY TOGGLE
// ==========================================

const toggleRegisterPassword = document.getElementById("toggleRegisterPassword");
const registerPasswordInput = document.getElementById("registerPassword");

if (toggleRegisterPassword && registerPasswordInput) {

    toggleRegisterPassword.addEventListener("click", function() {

        const isPasswordHidden = registerPasswordInput.type === "password";

        registerPasswordInput.type = isPasswordHidden ? "text" : "password";

        toggleRegisterPassword.setAttribute(
            "aria-label",
            isPasswordHidden ? "Hide password" : "Show password"
        );

        toggleRegisterPassword.setAttribute(
            "title",
            isPasswordHidden ? "Hide password" : "Show password"
        );

        if (isPasswordHidden) {

            // Eye-slash icon
            toggleRegisterPassword.innerHTML = `
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                >
                    <path d="M3 3l18 18"/>
                    <path d="M10.58 10.58a3 3 0 004.24 4.24"/>
                    <path d="M9.88 5.09A10.78 10.78 0 0112 5c6.5 0 10 7 10 7s-3.5 7-10 7-10-7-10-7-3.5-7-10-10-10-7-10-7"/>
                    <path d="M6.61 6.61A13.4 13.4 0 002 12s3.5 7 10 7a10.8 10.8 0 003.21-.49"/>
                </svg>
            `;

        } else {

            // Normal eye icon
            toggleRegisterPassword.innerHTML = `
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                >
                    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/>
                    <circle cx="12" cy="12" r="3"/>
                </svg>
            `;

        }

    });

}

// ==========================================
// OTHER COURSE TOGGLE
// ==========================================

const registerCourse = document.getElementById("registerCourse");
const otherCourseContainer = document.getElementById("otherCourseContainer");
const registerOtherCourse = document.getElementById("registerOtherCourse");

if (registerCourse && otherCourseContainer && registerOtherCourse) {

    registerCourse.addEventListener("change", function() {

        if (registerCourse.value === "Other") {

            otherCourseContainer.hidden = false;
            registerOtherCourse.required = true;

        } else {

            otherCourseContainer.hidden = true;
            registerOtherCourse.required = false;
            registerOtherCourse.value = "";

        }

    });

}

// ==========================================
// REGISTRATION - OTHER COURSE TOGGLE
// ==========================================

const registerCourseSelect = document.getElementById("registerCourse");
const registerOtherCourseContainer = document.getElementById("registerOtherCourseContainer");
const registerOtherCourseInput = document.getElementById("registerOtherCourse");

if (registerCourseSelect && registerOtherCourseContainer && registerOtherCourseInput) {

    registerCourseSelect.addEventListener("change", function () {

        if (this.value === "Other") {

            registerOtherCourseContainer.hidden = false;
            registerOtherCourseInput.required = true;

        } else {

            registerOtherCourseContainer.hidden = true;
            registerOtherCourseInput.required = false;
            registerOtherCourseInput.value = "";

        }

    });

}   

// ==========================================
// FORGOT PASSWORD AND RESET PASSWORD
// ==========================================

const forgotPasswordCard = document.getElementById("forgotPasswordCard");
const resetPasswordCard = document.getElementById("resetPasswordCard");

const forgotPasswordForm = document.getElementById("forgotPasswordForm");
const resetPasswordForm = document.getElementById("resetPasswordForm");

const forgotPasswordMessage = document.getElementById("forgotPasswordMessage");
const resetPasswordMessage = document.getElementById("resetPasswordMessage");

const showForgotPasswordLink = document.getElementById("showForgotPassword");
const backToLoginFromForgot = document.getElementById("backToLoginFromForgot");
const backToLoginFromReset = document.getElementById("backToLoginFromReset");

const forgotPasswordSubmitBtn = document.getElementById("forgotPasswordSubmitBtn");
const resetPasswordSubmitBtn = document.getElementById("resetPasswordSubmitBtn");

// ------------------------------------------
// SHOW FORGOT PASSWORD CARD
// ------------------------------------------

function showForgotPasswordForm() {

    loginCard.hidden = true;
    registerCard.hidden = true;
    forgotPasswordCard.hidden = false;
    resetPasswordCard.hidden = true;

    authSection.hidden = false;

    forgotPasswordMessage.textContent = "";
    resetPasswordMessage.textContent = "";
    loginMessage.textContent = "";
    registerMessage.textContent = "";

    if (landingPage) landingPage.hidden = true;
    if (portalContent) portalContent.hidden = true;
    if (siteFooter) siteFooter.hidden = true;

    authSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

}

// ------------------------------------------
// SHOW RESET PASSWORD CARD
// ------------------------------------------

function showResetPasswordForm() {

    loginCard.hidden = true;
    registerCard.hidden = true;
    forgotPasswordCard.hidden = true;
    resetPasswordCard.hidden = false;

    authSection.hidden = false;

    resetPasswordMessage.textContent = "";

    if (landingPage) landingPage.hidden = true;
    if (portalContent) portalContent.hidden = true;
    if (siteFooter) siteFooter.hidden = true;

    authSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

}

// ------------------------------------------
// RETURN TO LOGIN FROM FORGOT/RESET
// ------------------------------------------

function returnToLoginFromPasswordRecovery() {

    forgotPasswordCard.hidden = true;
    resetPasswordCard.hidden = true;

    showLoginForm();

}

// ------------------------------------------
// FORGOT PASSWORD NAVIGATION
// ------------------------------------------

if (showForgotPasswordLink) {

    showForgotPasswordLink.addEventListener("click", function(event) {

        event.preventDefault();

        showForgotPasswordForm();

    });

}

if (backToLoginFromForgot) {

    backToLoginFromForgot.addEventListener("click", function(event) {

        event.preventDefault();

        returnToLoginFromPasswordRecovery();

    });

}

if (backToLoginFromReset) {

    backToLoginFromReset.addEventListener("click", function(event) {

        event.preventDefault();

        returnToLoginFromPasswordRecovery();

    });

}

// ------------------------------------------
// REQUEST PASSWORD RESET EMAIL
// ------------------------------------------

if (forgotPasswordForm) {

    forgotPasswordForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const email = document.getElementById("forgotPasswordEmail")
            .value
            .trim();

        if (!email) {

            showAuthMessage(
                forgotPasswordMessage,
                "Please enter your college email."
            );

            return;

        }

        forgotPasswordSubmitBtn.disabled = true;
        forgotPasswordSubmitBtn.textContent = "Sending...";

        forgotPasswordMessage.textContent = "";

        try {

            const result = await apiRequest(
                "/api/auth/forgot-password",
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        email
                    })
                }
            );

            showAuthMessage(
                forgotPasswordMessage,
                result.message ||
                "Reset link has been sent to your email.",
                true
            );

            forgotPasswordForm.reset();

        } catch (error) {

            showAuthMessage(
                forgotPasswordMessage,
                error.message
            );

        } finally {

            forgotPasswordSubmitBtn.disabled = false;
            forgotPasswordSubmitBtn.textContent = "Send Reset Link";

        }

    });

}

// ------------------------------------------
// READ RESET TOKEN FROM EMAIL URL
// ------------------------------------------

function checkPasswordResetURL() {

    const hash = window.location.hash;

    if (!hash.startsWith("#reset-password")) {

        return;

    }

    const tokenMatch = hash.match(/[?&]token=([^&]+)/);

    if (!tokenMatch) {

        showLoginForm();

        showAuthMessage(
            loginMessage,
            "Invalid or missing password reset link."
        );

        return;

    }

    const resetToken = decodeURIComponent(tokenMatch[1]);

    window.passwordResetToken = resetToken;

    showResetPasswordForm();

}

// ------------------------------------------
// SUBMIT NEW PASSWORD
// ------------------------------------------

if (resetPasswordForm) {

    resetPasswordForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const password = document.getElementById("resetPassword").value;

        const confirmPassword = document.getElementById("confirmResetPassword").value;

        const token = window.passwordResetToken;

        if (!token) {

            showAuthMessage(
                resetPasswordMessage,
                "Invalid or expired reset link."
            );

            return;

        }

        if (password.length < 8) {

            showAuthMessage(
                resetPasswordMessage,
                "Password must contain at least 8 characters."
            );

            return;

        }

        if (password !== confirmPassword) {

            showAuthMessage(
                resetPasswordMessage,
                "Passwords do not match."
            );

            return;

        }

        resetPasswordSubmitBtn.disabled = true;
        resetPasswordSubmitBtn.textContent = "Resetting...";

        resetPasswordMessage.textContent = "";

        try {

            const result = await apiRequest(
                "/api/auth/reset-password",
                {

                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        token,
                        password
                    })

                }
            );

            showAuthMessage(
                resetPasswordMessage,
                result.message ||
                "Password reset successfully. Please log in.",
                true
            );

            resetPasswordForm.reset();

            window.passwordResetToken = null;

            // Remove the reset token from the URL
            history.replaceState(
                null,
                "",
                window.location.pathname +
                window.location.search
            );

            setTimeout(function() {

                returnToLoginFromPasswordRecovery();

                showAuthMessage(
                    loginMessage,
                    "Password reset successfully. Please log in.",
                    true
                );

            }, 1500);

        } catch (error) {

            showAuthMessage(
                resetPasswordMessage,
                error.message
            );

        } finally {

            resetPasswordSubmitBtn.disabled = false;
            resetPasswordSubmitBtn.textContent = "Reset Password";

        }

    });

}

// ------------------------------------------
// CHECK URL WHEN PAGE LOADS
// ------------------------------------------

checkPasswordResetURL();