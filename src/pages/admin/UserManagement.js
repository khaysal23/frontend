import { useEffect, useState } from "react";
import { FaTrashAlt, FaTimes } from "react-icons/fa";
import {
  getUsers,
  createUser,
  deleteUserById,
  toggleUserStatus,
} from "../../services/userService";
import { departments, normalizeDepartment } from "../../utils/academicData";
import "./UserManagement.css";

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);

  const emptyForm = {
    name: "",
    email: "",
    department: "",
    role: "",
    password: "",
  };

  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const data = await getUsers();
      setUsers(Array.isArray(data) ? data : []);
    } catch (error) {
      alert("Failed to load users from backend");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "department") {
      setForm((prev) => ({
        ...prev,
        department: normalizeDepartment(value),
      }));
      return;
    }

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const saveUser = async (e) => {
    e.preventDefault();

    if (!form.name || !form.email || !form.department || !form.role || !form.password) {
      alert("Please fill all fields");
      return;
    }

    try {
      const savedUser = await createUser({
        name: form.name,
        email: form.email.trim().toLowerCase(),
        department: form.department,
        role: form.role,
        password: form.password,
        status: "Active",
      });

      setUsers((prev) => [savedUser, ...prev]);
      setForm(emptyForm);
      setShowModal(false);
    } catch (error) {
      alert(error.message || "Failed to save user");
      console.error(error);
    }
  };

  const deleteUser = async (id) => {
    try {
      await deleteUserById(id);
      setUsers((prev) => prev.filter((user) => user.id !== id));
    } catch (error) {
      alert("Failed to delete user");
      console.error(error);
    }
  };

  const toggleStatus = async (id) => {
    try {
      const updatedUser = await toggleUserStatus(id);

      setUsers((prev) =>
        prev.map((user) => (user.id === id ? updatedUser : user))
      );
    } catch (error) {
      alert("Failed to update status");
      console.error(error);
    }
  };

  return (
    <div className="user-page">
      <div className="user-header">
        <h1>User Management</h1>
        <button className="add-user-btn" onClick={() => setShowModal(true)}>
          Add User
        </button>
      </div>

      <div className="user-table-wrapper">
        {loading ? (
          <p style={{ padding: "16px" }}>Loading users...</p>
        ) : (
          <table className="user-table">
            <thead>
              <tr>
                <th>Full Name</th>
                <th>Email</th>
                <th>Department</th>
                <th>Role</th>
                <th>Status</th>
                <th className="action-col">Actions</th>
              </tr>
            </thead>

            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td className="name-cell">{user.name}</td>
                  <td className="muted-cell">{user.email}</td>
                  <td className="muted-cell">{user.department}</td>

                  <td>
                    <button className="role-pill">{user.role}</button>
                  </td>

                  <td>
                    <button
                      className={`status-pill ${
                        user.status === "Active" ? "active" : "inactive"
                      }`}
                      onClick={() => toggleStatus(user.id)}
                    >
                      {user.status}
                    </button>
                  </td>

                  <td className="action-col">
                    <button
                      className="delete-btn"
                      onClick={() => deleteUser(user.id)}
                    >
                      <FaTrashAlt />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showModal && (
        <div className="modal-backdrop">
          <form className="add-user-modal" onSubmit={saveUser}>
            <div className="modal-header">
              <h2>Add New User</h2>
              <button
                type="button"
                className="modal-close"
                onClick={() => setShowModal(false)}
              >
                <FaTimes />
              </button>
            </div>

            <label>Full Name</label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Enter full name"
              autoFocus
              required
            />

            <label>Email</label>
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="Enter email address"
              required
            />

            <label>Department</label>
            <select
              name="department"
              value={form.department}
              onChange={handleChange}
              required
            >
              <option value="">Select department</option>

              {departments.map((department) => (
                <option key={department} value={department}>
                  {department}
                </option>
              ))}
            </select>

            <label>Temporary Password</label>
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              placeholder="e.g. Temp@2026"
              required
            />

            <label>Role</label>
            <select
              name="role"
              value={form.role}
              onChange={handleChange}
              required
            >
              <option value="">Select role</option>
              <option value="admin">Administrator</option>
              <option value="lecturer">Lecturer</option>
              <option value="student">Student</option>
            </select>

            <div className="modal-actions">
              <button
                type="button"
                className="cancel-btn"
                onClick={() => setShowModal(false)}
              >
                Cancel
              </button>

              <button type="submit" className="save-btn">
                Save User
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}