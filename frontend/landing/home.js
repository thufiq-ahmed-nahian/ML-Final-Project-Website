const text = "Predict Your Workout Calorie Burn with Machine Learning Now!";
const typingEl = document.getElementById("typing-text");

let index = 0;

function typeEffect() {
    if (index < text.length) {
        typingEl.textContent += text.charAt(index);
        index++;
        setTimeout(typeEffect, 45);
    }
}

window.onload = typeEffect;

// Profile dropdown toggle
const profileBtn = document.getElementById("profileToggle");
const profileDropdown = document.getElementById("profileDropdown");

profileBtn.addEventListener("click", (e) => {
  e.stopPropagation(); // prevent closing immediately
  profileDropdown.classList.toggle("active");
});

// Close dropdown when clicking outside
document.addEventListener("click", () => {
  profileDropdown.classList.remove("active");
});

/****************************************************** */


const supabaseClient = supabase.createClient(
  "https://dcsezpgxazhmffwzizvx.supabase.co",
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRjc2V6cGd4YXpobWZmd3ppenZ4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY1MDQ1MjIsImV4cCI6MjA4MjA4MDUyMn0.GWhBwDB9bdg32UF12W7ZHZWWzpMHovH2zFp-4qJjMzE"
);


// ================== WAIT FOR DOM ==================
document.addEventListener("DOMContentLoaded", () => {
  loadUserProfile();
});

// ================== MAIN FUNCTION ==================
async function loadUserProfile() {
  console.log("Checking session...");

  //  Get session
  const { data: { session }, error } = await supabaseClient.auth.getSession();

  if (error) {
    console.error("Session error:", error.message);
    return;
  }

  //  No user logged in
  if (!session) {
    console.log("No active session");
    return;
  }

  console.log("Session found:", session.user.email);

  const userId = session.user.id;

  //  Fetch user from DB
  const { data: profile, error: dbError } = await supabaseClient
    .from("user_info")
    .select("username, email, profile_image")  
    .eq("auth_user_id", userId)
    .single();


  if (dbError) {
    console.error("DB error:", dbError.message);
    return;
  }

  console.log("Profile fetched:", profile);

  // Update UI 
  updateProfileUI(profile);
}

// ================== UI UPDATE ==================
function updateProfileUI(profile) {
  const nameEl = document.querySelector(".profile-name");
  const emailEl = document.querySelector(".profile-email");
  const signoutBtn = document.querySelector(".signout");
  const profilechangebtn = document.querySelector(".change-profile");

  //  IMAGE ELEMENTS
  const navProfileImg = document.querySelector(".profile-btn img");
  const dropdownProfileImg = document.querySelector(".profile-img");

  if (!nameEl || !emailEl || !signoutBtn) {
    console.error("DOM elements not found");
    return;
  }

  // TEXT UPDATE
  nameEl.textContent = profile.username;
  emailEl.textContent = profile.email;

  signoutBtn.style.display = "inline";
  profilechangebtn.style.display = "inline";

  //  IMAGE UPDATE 
  if (profile.profile_image) {
    if (navProfileImg) navProfileImg.src = profile.profile_image;
    if (dropdownProfileImg) dropdownProfileImg.src = profile.profile_image;
  }

  console.log("UI UPDATED SUCCESSFULLY");
}


async function Signout(){
   await supabaseClient.auth.signOut();
   window.location.href = "home.html";
   const signoutBtn = document.querySelector(".signout");
   signoutBtn.style.display = 'none';
}

async function startPredict() {
  const session_current = await supabaseClient.auth.getSession();
  
  if (!session_current.data['session']) {
    window.location.href = "signin.html";
  }
  else{
    window.location.href = "../index.html";
  }
   
}

function changeProfile() {
  window.location.href = "updateprofile.html";
}



function calculateBMI() {
  const height = parseFloat(document.getElementById("bmiHeight").value);
  const weight = parseFloat(document.getElementById("bmiWeight").value);
  const more_info = document.getElementById("more-info");

  const resultEl = document.getElementById("bmiResult");
  const statusEl = document.getElementById("bmiStatus");

  if (!height || !weight || height <= 0 || weight <= 0) {
    resultEl.textContent = "";
    statusEl.textContent = "Please enter valid height and weight.";
    statusEl.style.color = "red";
    return;
  }

  const heightInMeters = height / 100;
  const bmi = (weight / (heightInMeters * heightInMeters)).toFixed(2);

  resultEl.textContent = "Your BMI: " + bmi;

  let status = "";
  let color = "";

  if (bmi < 18.5) {
    status = "Underweight";
    color = "orange";
  } else if (bmi >= 18.5 && bmi <= 24.9) {
    status = "Normal weight";
    color = "green";
  } else if (bmi >= 25 && bmi <= 29.9) {
    status = "Overweight";
    color = "darkorange";
  } else {
    status = "Obese";
    color = "red";
  }

  statusEl.textContent = status;
  statusEl.style.color = color;
  more_info.innerHTML = "click here to know more";
}


function calculateCalories() {
  const age = parseFloat(document.getElementById("cal_age").value);
  const height = parseFloat(document.getElementById("cal_height").value);
  const weight = parseFloat(document.getElementById("cal_weight").value);
  const gender = document.getElementById("cal_gender").value;
  const activity = parseFloat(document.getElementById("cal_activity").value);

  if (!age || !height || !weight || !gender || !activity) {
    alert("Please fill all fields");
    return;
  }

  let bmr;

  // Mifflin-St Jeor Equation (Gold Standard)
  if (gender === "male") {
    bmr = (10 * weight) + (6.25 * height) - (5 * age) + 5;
  } else {
    bmr = (10 * weight) + (6.25 * height) - (5 * age) - 161;
  }

  const dailyCalories = bmr * activity;

  document.getElementById("calorieResult").innerHTML = `
    <p><strong>BMR:</strong> ${bmr.toFixed(1)} kcal/day</p>
    <p><strong>Daily Calorie Need:</strong> ${dailyCalories.toFixed(1)} kcal/day</p>
  `;
}
