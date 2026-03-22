document.addEventListener("DOMContentLoaded", () => {
    const historyList = document.getElementById("historyList");

    // Function to render the history
    function renderHistory() {
        const history = JSON.parse(localStorage.getItem("translationHistory")) || [];
        historyList.innerHTML = "";  // Clear current history list

        if (history.length === 0) {
            historyList.innerHTML = "<li>No translation history available.</li>";
        }

        // Render the history in reverse order but use the original index for correct actions
        history.slice().reverse().forEach((item, index) => {
            const historyItem = document.createElement("li");
            historyItem.classList.add("history-item");

            historyItem.innerHTML = `
                <div class="history-content">
                    <div class="history-box english-box">
                        <span>${item.inputText}</span>
                    </div>
                    <div class="history-box translated-box">
                        <span>${item.translatedText}</span>
                    </div>
                    <div class="history-buttons">
                        <button class="copy-btn" data-index="${history.length - 1 - index}" title="Copy">
                            <i class="fa fa-copy"></i>
                        </button>
                        <button class="delete-btn" data-index="${history.length - 1 - index}" title="Delete">
                            <i class="fa fa-trash"></i>
                        </button>
                    </div>
                </div>
            `;

            historyList.appendChild(historyItem);
        });

        // Attach event listeners for copy and delete buttons
        document.querySelectorAll('.copy-btn').forEach(button => {
            button.addEventListener("click", handleCopy);
        });
        document.querySelectorAll('.delete-btn').forEach(button => {
            button.addEventListener("click", handleDelete);
        });
    }

    // Handle Copy functionality
    function handleCopy(event) {
        const button = event.target.closest('button');  // Find the button that was clicked
        const index = button.dataset.index;  // Get the correct index from the data attribute
        const history = JSON.parse(localStorage.getItem("translationHistory")) || [];
        const item = history[index];
        const textToCopy = `${item.inputText} → ${item.translatedText}`;

        navigator.clipboard.writeText(textToCopy).then(() => {
            alert("Text copied to clipboard!");
        }).catch(err => {
            console.error("Error copying text: ", err);
        });
    }

    // Handle Delete functionality
    function handleDelete(event) {
        const button = event.target.closest('button');  // Find the button that was clicked
        const index = button.dataset.index;  // Get the correct index from the data attribute
        const history = JSON.parse(localStorage.getItem("translationHistory")) || [];
        history.splice(index, 1);  // Remove the item from history array
        localStorage.setItem("translationHistory", JSON.stringify(history));

        renderHistory();  // Re-render the history to reflect the deletion
    }

    renderHistory();  // Initial render of the history
});
