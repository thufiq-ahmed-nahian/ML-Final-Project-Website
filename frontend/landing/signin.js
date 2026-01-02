const supabaseClient = supabase.createClient(
  "https://dcsezpgxazhmffwzizvx.supabase.co",
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRjc2V6cGd4YXpobWZmd3ppenZ4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY1MDQ1MjIsImV4cCI6MjA4MjA4MDUyMn0.GWhBwDB9bdg32UF12W7ZHZWWzpMHovH2zFp-4qJjMzE"
);

async function signin() {
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();

  if (!email || !password) {
    alert("Please enter email and password");
    return;
  }

  const { data, error } = await supabaseClient.auth.signInWithPassword({
    email,
    password
  });

  if (error) {
    alert(error.message);
    return;
  }

  // Email verification check
  if (!data.user.email_confirmed_at) {
    alert("Please verify your email before signing in");
    await supabaseClient.auth.signOut();
    return;
  }

  // Successful login
  window.location.href = "home.html";
}
