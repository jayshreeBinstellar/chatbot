import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut, Trash2, User, X, Eye, EyeOff } from "lucide-react";
import { deleteAccount, signOut, getProfile, updateProfile } from "../../services/auth";
import ProfileModal from "./ProfileModal";
import { useAuth } from "../../context/AuthContext";

const SettingSections = ({ isCollapsed }) => {
    const navigate = useNavigate();
    const dropdownRef = useRef(null);
    const { user } = useAuth();
    const [open, setOpen] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [showLogoutModal, setShowLogoutModal] = useState(false);
    const [showProfileModal, setShowProfileModal] = useState(false);
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [formData, setFormData] = useState({
        first_name: '',
        last_name: '',
        email: '',
        dob: '',
        gender: '',
        age: '',
        height_cm: '',
        weight_kg: '',
        sleep_target_hours: '',
        calorie_target: '',
        hydration_goal_ml: '',
        dietary_preferences: [],
        allergens: []
    })

    const [dietInput, setDietInput] = useState('')
    const [allergenInput, setAllergenInput] = useState('')

    const handleChange = (e) => {
        const { name, value } = e.target
        setFormData((prev) => ({ ...prev, [name]: value }))
    }

    const addItem = (type, value) => {
        if (!value.trim()) return
        setFormData((prev) => ({ ...prev, [type]: [...prev[type], value.trim()] }))
    }

    const removeItem = (type, index) => {
        setFormData((prev) => ({ ...prev, [type]: prev[type].filter((_, i) => i !== index) }))
    }

    // Prefill form using getProfile API
    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const res = await getProfile();
                // console.log("getProfile response:", res); // Debug log
                if (res?.data?.user) {
                    const user = res.data.user;
                    // console.log("User data:", user); // Debug log
                    const nameParts = user.full_name ? user.full_name.split(' ') : ['', '']
                    setFormData({
                        first_name: nameParts[0] || '',
                        last_name: nameParts.slice(1).join(' ') || '',
                        email: user.email || '',
                        dob: user.dob ? user.dob.split('T')[0] : '',
                        gender: user.gender || '',
                        age: user.age || '',
                        height_cm: user.height_cm || '',
                        weight_kg: user.weight_kg || '',
                        sleep_target_hours: user.sleep_target_hours || '',
                        calorie_target: user.calorie_target || '',
                        hydration_goal_ml: user.hydration_goal_ml || '',
                        dietary_preferences: user.dietary_preferences || [],
                        allergens: user.allergens || [],
                    })
                } else if (res?.user) {
                    // Alternative structure if API returns { user: ... }
                    const user = res.user;
                    // console.log("User data (alt structure):", user); // Debug log
                    const nameParts = user.full_name ? user.full_name.split(' ') : ['', '']
                    setFormData({
                        first_name: nameParts[0] || '',
                        last_name: nameParts.slice(1).join(' ') || '',
                        email: user.email || '',
                        dob: user.dob ? user.dob.split('T')[0] : '',
                        gender: user.gender || '',
                        age: user.age || '',
                        height_cm: user.height_cm || '',
                        weight_kg: user.weight_kg || '',
                        sleep_target_hours: user.sleep_target_hours || '',
                        calorie_target: user.calorie_target || '',
                        hydration_goal_ml: user.hydration_goal_ml || '',
                        dietary_preferences: user.dietary_preferences || [],
                        allergens: user.allergens || [],
                    })
                } else {
                    console.warn("No user data found in response");
                }
            } catch (err) {
                console.error("Error fetching profile:", err);
            }
        };
        if (showProfileModal) fetchProfile();
    }, [showProfileModal]);

    const handleLogout = async () => {
        try {
            await signOut();
            localStorage.removeItem("token");
            navigate("/signin", { replace: true });
        } catch (err) {
            console.error("Logout failed:", err);
        }
        setShowLogoutModal(false);
    };

    const handleProfileSave = async () => {
        try {
            const payload = {
                full_name: `${formData.first_name} ${formData.last_name}`,
                ...formData
            };
            await updateProfile(payload);
            alert("Profile updated successfully!");
            setShowProfileModal(false);
        } catch (err) {
            console.error("Update failed:", err);
            alert("Failed to update profile.");
        }
    };

    const handleDeleteConfirm = async () => {
        if (!password) {
            alert("Please enter your password.");
            return;
        }
        try {
            await deleteAccount(password);
            alert("Your account has been deleted.");
            localStorage.removeItem("token");
            navigate("/signin", { replace: true });
        } catch (err) {
            console.error("Delete failed:", err);
            alert("Failed to delete account.");
        }
        setShowDeleteModal(false);
    };

    const getInitials = (fullName) => {
        if (!fullName) return "";
        const nameParts = fullName.trim().split(' ');
        if (nameParts.length >= 2) {
            return `${nameParts[0].charAt(0)}${nameParts[1].charAt(0)}`.toUpperCase();
        } else if (nameParts.length === 1) {
            return nameParts[0].charAt(0).toUpperCase();
        }
        return "";
    };
    //click outside to close dropdown
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);


    return (
        <div className="relative" ref={dropdownRef}>
            {/* Settings main button */}
            <div className=" flex  hover:bg-gray-800 rounded-lg p-1  cursor-pointer">

                {(isCollapsed && (
                    <span
                         onClick={() => setOpen(!open)}
                    className="w-6 h-6 rounded-full bg-gray-800 border border-gray-600 flex items-center justify-center text-gray-300 text-sm font-semibold">
                        {user ? getInitials(user.full_name) : ""}
                    
                    </span>
                )
                )}

                {(!isCollapsed && (
                    <>
                    <span className="w-9 h-8 rounded-full bg-gray-800 border border-gray-600 flex items-center justify-center text-gray-300 text-sm font-semibold">
                        {user ? getInitials(user.full_name) : ""}
                    </span>
                    <button

                        onClick={() => setOpen(!open)}
                        className={`w-full flex items-center justify-between px-3 py-2  text-sm transition  
                      `}
                    >

                        <span>Settings</span>
                        <span className={`transform transition-transform ${open ? "-rotate-90" : ""}`}>›</span>
                    </button>
                    </>
                ))}


            </div>
            {/* Dropdown options */}
            {open && (
                <div className={`absolute border border-gray-700 rounded-lg bg-gray-900 shadow-lg z-50 bottom-full mt-1 left-0 w-48`}>
                    <button
                        onClick={() => {
                            setShowProfileModal(true);
                            setOpen(false);
                        }}
                        className="flex items-center w-full text-left px-4 py-2 text-muted-foreground hover:bg-muted hover:text-gray-400 rounded-md text-sm"
                    >
                        <User className="w-4 h-4 mr-2" />
                        Personal Data
                    </button>

                    <button
                        onClick={() => {
                            setShowDeleteModal(true);
                            setOpen(false);
                        }}
                        className="flex items-center w-full text-left px-4 py-2 text-muted-foreground hover:bg-muted hover:text-destructive rounded-md text-sm"
                    >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete Account
                    </button>

                    <button
                        onClick={() => {
                            setShowLogoutModal(true);
                            setOpen(false);
                        }}
                        className="flex items-center w-full text-left px-4 py-2 text-muted-foreground hover:bg-muted hover:text-gray-400 rounded-md text-sm"
                    >
                        <LogOut className="w-4 h-4 mr-2" />
                        Logout
                    </button>
                </div>
            )}

            {/* Logout Confirmation Modal */}
            {showLogoutModal && (
                <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50">
                    <div className="bg-gray-900 p-6 rounded-xl w-96 border border-border border-gray-400">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-lg font-semibold text-gray-400">Confirm Logout</h2>
                            <button onClick={() => setShowLogoutModal(false)}>
                                <X className="text-gray-400" />
                            </button>
                        </div>

                        <p className="text-gray-400 text-sm mb-4">
                            Are you sure you want to logout?
                        </p>

                        <div className="flex justify-end space-x-2">
                            <button
                                onClick={() => setShowLogoutModal(false)}
                                className="px-2 py-1 text-sm bg-gray-600 text-gray-300 rounded-md hover:bg-gray-700"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleLogout}
                                className="px-2 py-1 text-sm bg-gray-600 text-gray-300 rounded-md hover:bg-gray-700"
                            >
                                Logout
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Account Modal */}
            {showDeleteModal && (
                <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50">
                    <div className="bg-gray-900 p-6 rounded-xl w-96 border border-border border-gray-400">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-lg font-semibold text-gray-400">Confirm Delete</h2>
                            <button onClick={() => {
                                setShowDeleteModal(false);
                                setPassword("");
                            }}>
                                <X className="text-gray-400" />
                            </button>
                        </div>

                        <p className="text-gray-400 text-sm mb-3">
                            Enter your password to confirm account deletion.
                        </p>

                        <div className="relative mb-4">
                            <input
                                type={showPassword ? "text" : "password"}
                                placeholder="Enter password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full p-2 pr-10 bg-gray-800 text-gray-200 rounded-md border border-input focus:outline-none focus:ring-2 focus:ring-ring"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-500"
                            >
                                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            </button>
                        </div>

                        <div className="flex justify-end space-x-2">
                            <button
                                onClick={() => {
                                    setShowDeleteModal(false);
                                    setPassword("");
                                }}
                                className="px-2 py-1 text-sm bg-gray-600 text-gray-300 rounded-md hover:bg-gray-700"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleDeleteConfirm}
                                className="px-2 py-1 text-sm bg-gray-600 text-gray-300 rounded-md hover:bg-gray-700"
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Personal Data Modal */}
            {showProfileModal && (
                <ProfileModal
                    formData={formData}
                    setFormData={setFormData}
                    handleChange={handleChange}
                    handleProfileSave={handleProfileSave}
                    setShowProfileModal={setShowProfileModal}
                />
            )}
        </div>
    );
};

export default SettingSections;
