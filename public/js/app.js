setTimeout(() => {
  document.querySelectorAll(".alert").forEach((alert) => {
    bootstrap.Alert.getOrCreateInstance(alert).close();
  });
}, 4000);

const deleteModal = document.getElementById("deleteConfirmModal");
const deleteForm = document.getElementById("deleteConfirmForm");

deleteModal?.addEventListener("show.bs.modal", (event) => {
  deleteForm.action = event.relatedTarget.dataset.deleteAction;
});

document.querySelectorAll("form").forEach((form) => {
  form.addEventListener("submit", () => {
    const submitButton = form.querySelector('button[type="submit"], button:not([type])');
    if (!submitButton || submitButton.disabled) return;

    submitButton.dataset.originalText = submitButton.innerHTML;
    submitButton.disabled = true;
    submitButton.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Loading...';
  });
});
