import React from "react";
import { X } from "lucide-react";

function ProfileModal({
    formData,
    setFormData,
    handleChange,
    handleProfileSave,
    setShowProfileModal,
}) {
    return (
        <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50">
            <div className="bg-gray-900 p-6 rounded-xl w-[60%] border border-gray-600 max-h-[80vh] overflow-y-auto">

                {/* Header */}
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-lg font-semibold text-gray-300">Edit Profile</h2>
                    <button onClick={() => setShowProfileModal(false)}>
                        <X className="text-gray-400" />
                    </button>
                </div>

                <div className="space-y-4">

                    {/* First & Last Name */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-1">
                                First Name *
                            </label>
                            <input
                                required
                                type="text"
                                name="first_name"
                                placeholder="Enter your first name"
                                value={formData.first_name}
                                onChange={handleChange}
                                className="w-full p-2 bg-gray-800 text-gray-300 rounded-md border border-gray-600
                                focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-1">
                                Last Name *
                            </label>
                            <input
                                required
                                type="text"
                                name="last_name"
                                placeholder="Enter your last name"
                                value={formData.last_name}
                                onChange={handleChange}
                                className="w-full p-2 bg-gray-800 text-gray-300 rounded-md border border-gray-600
                                focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                    </div>

                    {/* Email & DOB */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-1">
                                Email *
                            </label>
                            <input
                                required
                                type="email"
                                placeholder="Enter your email"
                                value={formData.email}
                                onChange={(e) =>
                                    setFormData({ ...formData, email: e.target.value })
                                }
                                className="w-full p-2 bg-gray-800 text-gray-300 rounded-md border border-gray-600
                                focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-1">
                                Date of Birth *
                            </label>
                            <input
                                required
                                type="date"
                                value={formData.dob}
                                onChange={(e) =>
                                    setFormData({ ...formData, dob: e.target.value })
                                }
                                className="w-full p-2 bg-gray-800 text-gray-300 rounded-md border border-gray-600
                                focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                    </div>

                    {/* Gender / Age / Height */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-1">
                                Gender *
                            </label>
                            <input
                                required
                                type="text"
                                placeholder="Enter gender"
                                value={formData.gender}
                                onChange={(e) =>
                                    setFormData({ ...formData, gender: e.target.value })
                                }
                                className="w-full p-2 bg-gray-800 text-gray-300 rounded-md border border-gray-600
                                focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-1">
                                Age *
                            </label>
                            <input
                                required
                                type="number"
                                placeholder="Enter age"
                                value={formData.age}
                                onChange={(e) =>
                                    setFormData({ ...formData, age: e.target.value })
                                }
                                className="w-full p-2 bg-gray-800 text-gray-300 rounded-md border border-gray-600
                                focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-1">
                                Height (cm) *
                            </label>
                            <input
                                required
                                type="number"
                                placeholder="Enter height"
                                value={formData.height_cm}
                                onChange={(e) =>
                                    setFormData({ ...formData, height_cm: e.target.value })
                                }
                                className="w-full p-2 bg-gray-800 text-gray-300 rounded-md border border-gray-600
                                focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                    </div>

                    {/* Weight */}
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1">
                            Weight (kg) *
                        </label>
                        <input
                            required
                            type="number"
                            placeholder="Enter weight"
                            value={formData.weight_kg}
                            onChange={(e) =>
                                setFormData({ ...formData, weight_kg: e.target.value })
                            }
                            className="w-full p-2 bg-gray-800 text-gray-300 rounded-md border border-gray-600
                            focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    {/* Sleep Target */}
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1">
                            Sleep Target Hours *
                        </label>
                        <input
                            required
                            type="number"
                            placeholder="Enter sleep hours"
                            value={formData.sleep_target_hours}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    sleep_target_hours: e.target.value,
                                })
                            }
                            className="w-full p-2 bg-gray-800 text-gray-300 rounded-md border border-gray-600
                            focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    {/* Calorie Target */}
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1">
                            Calorie Target *
                        </label>
                        <input
                            required
                            type="number"
                            placeholder="Enter calorie target"
                            value={formData.calorie_target}
                            onChange={(e) =>
                                setFormData({ ...formData, calorie_target: e.target.value })
                            }
                            className="w-full p-2 bg-gray-800 text-gray-300 rounded-md border border-gray-600
                            focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    {/* Hydration Goal */}
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1">
                            Hydration Goal (ml) *
                        </label>
                        <input
                            required
                            type="number"
                            placeholder="Enter ml"
                            value={formData.hydration_goal_ml}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    hydration_goal_ml: e.target.value,
                                })
                            }
                            className="w-full p-2 bg-gray-800 text-gray-300 rounded-md border border-gray-600
                            focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    {/* Dietary Preferences */}
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1">
                            Dietary Preferences *
                        </label>
                        <input
                            required
                            type="text"
                            placeholder="e.g., Vegan, Sugar-free"
                            value={(formData.dietary_preferences || []).join(", ")}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    dietary_preferences: e.target.value
                                        .split(",")
                                        .map((s) => s.trim()),
                                })
                            }
                            className="w-full p-2 bg-gray-800 text-gray-300 rounded-md border border-gray-600
                            focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    {/* Allergens */}
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1">
                            Allergens *
                        </label>
                        <input
                            required
                            type="text"
                            placeholder="e.g., Peanuts, Gluten"
                            value={(formData.allergens || []).join(", ")}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    allergens: e.target.value
                                        .split(",")
                                        .map((s) => s.trim()),
                                })
                            }
                            className="w-full p-2 bg-gray-800 text-gray-300 rounded-md border border-gray-600
                            focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                </div>

                {/* Buttons */}
                <div className="flex justify-end space-x-2 mt-4">
                    <button onClick={() => setShowProfileModal(false)}
                        className="px-2 py-1 text-sm bg-gray-600 text-gray-300 rounded-md hover:bg-gray-700" >
                        Cancel
                    </button>
                    <button
                        onClick={handleProfileSave}
                        className="px-2 py-1 text-sm bg-gray-600 text-gray-300 rounded-md hover:bg-gray-700" >
                        Save
                    </button>
                </div>
            </div>
        </div>
    );
}

export default ProfileModal;
