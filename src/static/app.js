document.addEventListener("DOMContentLoaded", () => {
  const activitiesList = document.getElementById("activities-list");
  const activitySelect = document.getElementById("activity");
  const signupForm = document.getElementById("signup-form");
  const messageDiv = document.getElementById("message");
  const toast = document.getElementById("toast");
  let toastTimeoutId;

  function showToast(message, type = "success") {
    toast.textContent = message;
    toast.className = `toast ${type}`;
    toast.classList.remove("hidden");

    clearTimeout(toastTimeoutId);
    toastTimeoutId = setTimeout(() => {
      toast.classList.add("hidden");
    }, 4000);
  }

  // Function to fetch activities from API
  async function fetchActivities() {
    try {
      const response = await fetch("/activities");
      const activities = await response.json();

      // Clear loading message
      activitiesList.innerHTML = "";
      activitySelect.innerHTML = '<option value="">-- Select an activity --</option>';

      // Populate activities list
      Object.entries(activities).forEach(([name, details]) => {
        const activityCard = document.createElement("div");
        activityCard.className = "activity-card";

        const spotsLeft = details.max_participants - details.participants.length;
        const participants = details.participants || [];
        const participantsMarkup = participants.length
          ? `<div class="participants-section">
              <p class="participants-title"><strong>Participants:</strong></p>
              <ul class="participants-list">
                ${participants
                  .map(
                    (email) => `
                      <li class="participant-row">
                        <span class="participant-email">${email}</span>
                        <button
                          type="button"
                          class="delete-participant-btn"
                          data-activity="${name}"
                          data-email="${email}"
                          aria-label="Remove ${email} from ${name}"
                        >
                          ✕
                        </button>
                      </li>`
                  )
                  .join("")}
              </ul>
            </div>`
          : `<div class="participants-section empty">
              <p class="participants-title"><strong>Participants:</strong></p>
              <p class="muted">No students signed up yet.</p>
            </div>`;

        activityCard.innerHTML = `
          <h4>${name}</h4>
          <p>${details.description}</p>
          <p><strong>Schedule:</strong> ${details.schedule}</p>
          <p><strong>Availability:</strong> ${spotsLeft} spots left</p>
          ${participantsMarkup}
        `;

        activitiesList.appendChild(activityCard);

        // Add option to select dropdown
        const option = document.createElement("option");
        option.value = name;
        option.textContent = name;
        activitySelect.appendChild(option);
      });
    } catch (error) {
      activitiesList.innerHTML = "<p>Failed to load activities. Please try again later.</p>";
      console.error("Error fetching activities:", error);
    }
  }

  activitiesList.addEventListener("click", async (event) => {
    const deleteButton = event.target.closest(".delete-participant-btn");

    if (!deleteButton) {
      return;
    }

    const activity = deleteButton.dataset.activity;
    const email = deleteButton.dataset.email;

    try {
      const response = await fetch(
        `/activities/${encodeURIComponent(activity)}/signup?email=${encodeURIComponent(email)}`,
        {
          method: "DELETE",
        }
      );

      const result = await response.json();

      if (response.ok) {
        showToast(result.message, "success");
        await fetchActivities();
      } else {
        showToast(result.detail || "An error occurred", "error");
      }
    } catch (error) {
      showToast("Failed to unregister participant. Please try again.", "error");
      console.error("Error unregistering participant:", error);
    }
  });

  // Handle form submission
  signupForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("email").value;
    const activity = document.getElementById("activity").value;

    try {
      const response = await fetch(
        `/activities/${encodeURIComponent(activity)}/signup?email=${encodeURIComponent(email)}`,
        {
          method: "POST",
        }
      );

      const result = await response.json();

      if (response.ok) {
        showToast(result.message, "success");
        signupForm.reset();
        await fetchActivities();
      } else {
        showToast(result.detail || "An error occurred", "error");
      }
    } catch (error) {
      showToast("Failed to sign up. Please try again.", "error");
      console.error("Error signing up:", error);
    }
  });

  // Initialize app
  fetchActivities();
});
