// If user is logged in, auto redirect to chat
const existing = localStorage.getItem("chat_user");
if(existing) {
    window.location.href = "../view/chat.html";
}

$("#loginBtn").on("click", async () => {

    $("#msg").text("");

    const payload = {
        username: $("#username").val().trim(),
        password: $("#password").val()
    };

    try {
        const res = await fetch("/api/auth/login", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify(payload)
        });

        const data = await res.json();
        if (!res.ok) return $("#msg").text(data.message || "Login failed.");

        localStorage.setItem("chat_user", JSON.stringify(data.user));
        window.location.href = "/view/chat.html";

    } catch (e) {
        $("#msg").text("Network error");
    }
});