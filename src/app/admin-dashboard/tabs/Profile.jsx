export default function Profile({
  user,
  profile,
  adminProfileForm,
  setAdminProfileForm,
  actionBusy,
  handleSaveAdminProfile,
}) {
  const updateField = (field) => (event) =>
    setAdminProfileForm((current) => ({
      ...current,
      [field]: event.target.value,
    }));

  const initials = (adminProfileForm.name || user?.displayName || "Admin")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <form className="profile-form admin-profile-form" onSubmit={handleSaveAdminProfile}>
      <div className="admin-profile-form__identity">
        <div className="admin-profile-form__avatar">{initials}</div>
        <div>
          <span className="eyebrow">Platform Administrator</span>
          <h2>{adminProfileForm.name || "Admin Profile"}</h2>
          <p>{user?.email || ""}</p>
        </div>
        <span className="status-pill status-pill--approved">Active Admin</span>
      </div>

      <div className="admin-profile-form__section">
        <div>
          <h3>Personal details</h3>
          <p>Information shown in admin navigation and account records.</p>
        </div>
        <div className="profile-grid">
          <label>Full Name<input required value={adminProfileForm.name} onChange={updateField("name")} /></label>
          <label>Email Address<input value={user?.email || ""} disabled /></label>
          <label>Phone Number<input value={adminProfileForm.phone} onChange={updateField("phone")} /></label>
          <label>Alternate / WhatsApp<input value={adminProfileForm.whatsapp} onChange={updateField("whatsapp")} /></label>
          <label>Job Title<input value={adminProfileForm.jobTitle} onChange={updateField("jobTitle")} placeholder="e.g. Platform Administrator" /></label>
          <label>Department<input value={adminProfileForm.department} onChange={updateField("department")} placeholder="e.g. Operations" /></label>
        </div>
      </div>

      <div className="admin-profile-form__section">
        <div>
          <h3>Location &amp; preferences</h3>
          <p>Set the admin account's office and regional preferences.</p>
        </div>
        <div className="profile-grid">
          <label>Country<input value={adminProfileForm.country} onChange={updateField("country")} /></label>
          <label>City<input value={adminProfileForm.city} onChange={updateField("city")} /></label>
          <label>Timezone<input value={adminProfileForm.timezone} onChange={updateField("timezone")} placeholder="e.g. Asia/Karachi" /></label>
          <label className="profile-grid__full">Office Address<textarea rows={3} value={adminProfileForm.address} onChange={updateField("address")} /></label>
          <label className="profile-grid__full">Admin Bio<textarea rows={4} value={adminProfileForm.bio} onChange={updateField("bio")} placeholder="Short responsibility summary..." /></label>
        </div>
      </div>

      <div className="admin-profile-form__footer">
        <small>Role: {profile?.role || "admin"} · Account status: {profile?.accountStatus || "active"}</small>
        <button className="account-submit" disabled={actionBusy === "admin-profile"}>
          {actionBusy === "admin-profile" ? "Saving..." : "Save Admin Profile"}
        </button>
      </div>
    </form>
  );
}
