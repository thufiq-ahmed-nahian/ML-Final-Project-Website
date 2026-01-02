const supabaseClient = supabase.createClient(
  "https://dcsezpgxazhmffwzizvx.supabase.co",
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRjc2V6cGd4YXpobWZmd3ppenZ4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY1MDQ1MjIsImV4cCI6MjA4MjA4MDUyMn0.GWhBwDB9bdg32UF12W7ZHZWWzpMHovH2zFp-4qJjMzE"
);

async function signup(){
  const username = document.getElementById("username").value;
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;
  const msg = document.getElementById("msg");

  // 1️⃣ Check if email already exists in DB
  const { data: existing } = await supabaseClient
    .from("user_info")
    .select("email")
    .eq("email", email)
    .single();

  if(existing){
    alert("This email already exists");
    window.location.reload();
    return;
  }

  // 2️⃣ Create auth account
  const { data, error } = await supabaseClient.auth.signUp({
    email,
    password,
    options:{
        emailRedirectTo: 'http://127.0.0.1:3000/MLFinalProjectWebsite/frontend/landing/home.html'
    }
  });

  if(error){
    msg.innerText = error.message;
    return;
  }

  // 3️⃣ Insert into user_info table
  await supabaseClient.from("user_info").insert([{
    auth_user_id: data.user.id,
    email: email,
    username: username
  }]);

  msg.style.color="green";
  msg.innerText = "Check your email and verify to continue";

  
}