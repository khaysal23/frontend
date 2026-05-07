import { useEffect, useState } from "react";
import { FaPlus, FaShieldAlt, FaPen, FaTrashAlt, FaTimes } from "react-icons/fa";
import {
  getRoles,
  createRole,
  updateRole,
  deleteRoleById,
} from "../../services/roleService";
import "./RoleManagement.css";

const allPermissions = [
  "Manage Users",
  "Manage Roles",
  "Create Timetable",
  "Manage Venues",
  "View Conflicts",
  "View Reports",
  "View Timetable",
  "Cancel Session",
  "Reschedule Session",
  "View Free Venues",
];

export default function RoleManagement() {
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);

  const emptyForm = {
    name: "",
    description: "",
    permissions: [],
  };

  const [modalType, setModalType] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    loadRoles();
  }, []);

  const loadRoles = async () => {
    try {
      const data = await getRoles();
      setRoles(data);
    } catch (error) {
      alert("Failed to load roles from backend");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    setModalType("create");
    setEditingId(null);
    setForm(emptyForm);
  };

  const openEditModal = (role) => {
    setModalType("edit");
    setEditingId(role.id);
    setForm({
      name: role.name,
      description: role.description,
      permissions: role.permissions || [],
    });
  };

  const closeModal = () => {
    setModalType(null);
    setEditingId(null);
    setForm(emptyForm);
  };

  const togglePermission = (permission) => {
    const exists = form.permissions.includes(permission);

    setForm({
      ...form,
      permissions: exists
        ? form.permissions.filter((p) => p !== permission)
        : [...form.permissions, permission],
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name || !form.description) {
      alert("Please enter role name and description");
      return;
    }

    try {
      if (modalType === "create") {
        const savedRole = await createRole(form);
        setRoles((prev) => [savedRole, ...prev]);
      } else {
        const updated = await updateRole(editingId, form);
        setRoles((prev) =>
          prev.map((role) => (role.id === editingId ? updated : role))
        );
      }

      closeModal();
    } catch (error) {
      alert("Failed to save role");
      console.error(error);
    }
  };

  const deleteRole = async (id) => {
    try {
      await deleteRoleById(id);
      setRoles((prev) => prev.filter((role) => role.id !== id));
    } catch (error) {
      alert("Failed to delete role");
      console.error(error);
    }
  };

  return (
    <div className="role-page">
      <div className="role-top">
        <div>
          <h1>Role Management</h1>
          <p>Define roles and assign permissions</p>
        </div>

        <button className="add-role-btn" onClick={openCreateModal}>
          <FaPlus />
          <span>Add Role</span>
        </button>
      </div>

      {loading ? (
        <p>Loading roles...</p>
      ) : (
        <div className="role-list">
          {roles.map((role) => (
            <div className="role-card" key={role.id}>
              <div className="role-card-main">
                <div className="role-icon">
                  <FaShieldAlt />
                </div>

                <div className="role-info">
                  <div className="role-name-row">
                    <h2>{role.name}</h2>
                    <span>{role.users} users</span>
                  </div>

                  <p className="role-desc">{role.description}</p>

                  <p className="permission-title">
                    Permissions ({role.permissions?.length || 0})
                  </p>

                  <div className="permission-list">
                    {(role.permissions || []).map((permission) => (
                      <span className="permission-pill" key={permission}>
                        {permission}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="role-actions">
                <button className="edit-btn" onClick={() => openEditModal(role)}>
                  <FaPen />
                </button>

                <button
                  className="delete-role-btn"
                  onClick={() => deleteRole(role.id)}
                >
                  <FaTrashAlt />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalType && (
        <div className="role-modal-backdrop">
          <form className="role-modal" onSubmit={handleSubmit}>
            <div className="role-modal-header">
              <h2>{modalType === "create" ? "Create New Role" : "Edit Role"}</h2>

              <button type="button" className="close-role-modal" onClick={closeModal}>
                <FaTimes />
              </button>
            </div>

            <label>Role Name</label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Department Head"
              autoFocus
            />

            <label>Description</label>
            <input
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Brief description of the role"
            />

            <label>Permissions</label>
            <div className="checkbox-box">
              {allPermissions.map((permission) => (
                <label className="checkbox-item" key={permission}>
                  <input
                    type="checkbox"
                    checked={form.permissions.includes(permission)}
                    onChange={() => togglePermission(permission)}
                  />
                  <span>{permission}</span>
                </label>
              ))}
            </div>

            <div className="role-modal-actions">
              <button type="button" className="cancel-role-btn" onClick={closeModal}>
                Cancel
              </button>

              <button type="submit" className="save-role-btn">
                {modalType === "create" ? "Create Role" : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}