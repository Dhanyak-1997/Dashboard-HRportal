
console.log("Helpdesk JavaScript loaded successfully!");

const form = document.getElementById("ticketForm");
const message = document.getElementById("message");
const submitBtn = document.getElementById("submitBtn");

// Check whether required HTML elements exist
if (!form || !message || !submitBtn) {
    console.error("Error: Required HTML elements not found!");
} else {

    form.addEventListener("submit", async function (event) {

        // Prevent default browser form submission
        event.preventDefault();

        console.log("Ticket form submission detected!");

        // Collect ticket details
        const ticketData = {
            employee_name: document.getElementById("employee_name").value.trim(),
            email: document.getElementById("email").value.trim(),
            department: document.getElementById("department").value,
            category: document.getElementById("category").value,
            priority: document.getElementById("priority").value,
            description: document.getElementById("description").value.trim()
        };

        console.log("Ticket Data:", ticketData);

        // Validate form fields
        if (
            !ticketData.employee_name ||
            !ticketData.email ||
            !ticketData.department ||
            !ticketData.category ||
            !ticketData.priority ||
            !ticketData.description
        ) {
            message.className = "error";
            message.textContent = "Please fill in all required fields.";
            return;
        }

        // Disable button during submission
        submitBtn.disabled = true;
        submitBtn.textContent = "Submitting...";

        message.textContent = "";
        message.className = "";

        try {

            console.log("Sending ticket to backend...");

            // Send ticket to Express backend
            const response = await fetch("/api/tickets", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(ticketData)
            });

            console.log("Server Response Status:", response.status);

            // Read backend response
            const responseText = await response.text();

            let result;

            try {
                result = JSON.parse(responseText);
            } catch {
                throw new Error(
                    "Invalid server response. Please check the backend API."
                );
            }

            console.log("Backend Response:", result);

            // Check whether request was successful
            if (!response.ok) {
                throw new Error(
                    result.message ||
                    result.error ||
                    "Ticket submission failed."
                );
            }

            // Display success message
            message.className = "success";

            message.textContent =
                `Ticket submitted successfully! Your Ticket ID is ${result.ticket_id || result.id || "Created"}`;

            // Clear form after successful submission
            form.reset();

            console.log("Ticket submitted successfully!");

        } catch (error) {

            console.error("Ticket Submission Error:", error);

            message.className = "error";
            message.textContent =
                error.message || "Something went wrong. Please try again.";

        } finally {

            // Re-enable submit button
            submitBtn.disabled = false;
            submitBtn.textContent = "Submit Ticket";

        }

    });

}
