const supabaseClient = supabase.createClient(
  "https://dcsezpgxazhmffwzizvx.supabase.co",
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRjc2V6cGd4YXpobWZmd3ppenZ4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY1MDQ1MjIsImV4cCI6MjA4MjA4MDUyMn0.GWhBwDB9bdg32UF12W7ZHZWWzpMHovH2zFp-4qJjMzE"
);


let currentUserId = null;

// Load current session & user data
async function loadProfile() {
  const { data: { session } } = await supabaseClient.auth.getSession();

  if (!session) {
    alert("Please sign in");
    window.location.href = "signin.html";
    return;
  }

  currentUserId = session.user.id;
  document.getElementById("email").value = session.user.email;

  const { data } = await supabaseClient
    .from("user_info")
    .select("username, profile_image")
    .eq("auth_user_id", currentUserId)
    .single();

  document.getElementById("username").value = data.username;

  if (data.profile_image) {
    document.getElementById("preview").src = data.profile_image;
  }
}

loadProfile();

// Preview image instantly
document.getElementById("image").addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (file) {
    document.getElementById("preview").src = URL.createObjectURL(file);
  }
});

async function updateProfile() {
  const username = document.getElementById("username").value.trim();
  const imageFile = document.getElementById("image").files[0];

  if (!username) {
    alert("Username required");
    return;
  }

  let imageUrl = null;

  // Upload image if selected
  if (imageFile) {
    const filePath = `${currentUserId}/${Date.now()}_${imageFile.name}`;

    const { error: uploadError } = await supabaseClient.storage
      .from("profile-images")
      .upload(filePath, imageFile, { upsert: true });

    if (uploadError) {
      alert(uploadError.message);
      return;
    }

    const { data } = supabaseClient.storage
      .from("profile-images")
      .getPublicUrl(filePath);

    imageUrl = data.publicUrl;
  }

  // Update DB
  const { error } = await supabaseClient
    .from("user_info")
    .update({
      username: username,
      profile_image: imageUrl
    })
    .eq("auth_user_id", currentUserId);

  if (error) {
    alert(error.message);
    return;
  }

  alert("Profile successfully updated");
  window.location.href = "home.html";
}
