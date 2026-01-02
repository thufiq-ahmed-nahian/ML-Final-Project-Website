/* ================= SUPABASE CLIENT ================= */
const supabaseClient = supabase.createClient(
  "https://dcsezpgxazhmffwzizvx.supabase.co",
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRjc2V6cGd4YXpobWZmd3ppenZ4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY1MDQ1MjIsImV4cCI6MjA4MjA4MDUyMn0.GWhBwDB9bdg32UF12W7ZHZWWzpMHovH2zFp-4qJjMzE"
);

/* ================= FETCH HISTORY ================= */
async function loadPredictionHistory() {

  //  Get session
  const { data: sessionData } = await supabaseClient.auth.getSession();

  if (!sessionData.session) {
    alert("Please sign in first.");
    window.location.href = "signin.html";
    return;
  }

  const userEmail = sessionData.session.user.email;

  //  Fetch history for THIS USER ONLY
  const { data, error } = await supabaseClient
    .from("prediction_history")
    .select("*")
    .eq("email", userEmail)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Fetch error:", error.message);
    return;
  }

  const tbody = document.getElementById("historyBody");
  const emptyMsg = document.getElementById("emptyMsg");

  tbody.innerHTML = "";

  if (!data || data.length === 0) {
    emptyMsg.textContent = "No prediction history found.";
    return;
  }

  emptyMsg.textContent = "";

  //  Render rows
  data.forEach(row => {
    const tr = document.createElement("tr");

  tr.innerHTML = `
  <td>${new Date(row.created_at).toLocaleString()}</td>
  <td>${row.gender}</td>
  <td>${row.age}</td>
  <td>${row.height}</td>
  <td>${row.weight}</td>
  <td>${row.workout_duration}</td>
  <td>${row.heart_rate}</td>
  <td>${row.body_temperature}</td>
  <td>${row.model}</td>
  <td><b>${row.predicted_calories}</b></td>
  <td>
    <button class="delete-btn" onclick="deleteRow('${row.id}', this)">
      Delete
    </button>
  </td>
`;

    tbody.appendChild(tr);
  });
}

// Load on page open
loadPredictionHistory();

//delete a row
async function deleteRow(id, btn) {

  if (!confirm("Are you sure you want to delete this record?")) return;

  const { error } = await supabaseClient
    .from("prediction_history")
    .delete()
    .eq("id", id);

  if (error) {
    alert("Delete failed: " + error.message);
    return;
  }

  // Remove row from UI
  const row = btn.closest("tr");
  row.remove();
}

