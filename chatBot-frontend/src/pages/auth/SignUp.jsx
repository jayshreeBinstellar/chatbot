import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { signUp } from '../../services/Auth'
import { useNavigate } from 'react-router-dom'

const SignUp = () => {
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    password: '',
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

  const [status, setStatus] = useState(null)
  const auth = useAuth()
  const navigate = useNavigate()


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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('loading');

    const payload = {
      full_name: `${formData.first_name} ${formData.last_name}`,
      email: formData.email,
      password: formData.password,
      dob: formData.dob,
      gender: formData.gender,
      age: Number(formData.age),
      height_cm: Number(formData.height_cm),
      weight_kg: Number(formData.weight_kg),
      sleep_target_hours: Number(formData.sleep_target_hours),
      calorie_target: Number(formData.calorie_target),
      hydration_goal_ml: Number(formData.hydration_goal_ml),
      dietary_preferences: formData.dietary_preferences,
      allergens: formData.allergens
    };

    try {
      const res = await signUp(payload);

      if (res.success || res.message === 'User registered successfully') {
        setStatus('success');
        setTimeout(() => {
          navigate('/signin');
        }, 1500);
      } else if (res.message === 'Email already registered') {
        setStatus('email-exists');
      } else {
        setStatus('error');
      }
    } catch (err) {
      if (err?.response?.data?.message === 'Email already registered') {
        setStatus('email-exists');
      } else {
        setStatus('error');
      }
      console.error(err);
    }
  };

  const suggestedDiets = ['Vegetarian', 'Vegan', 'Keto', 'Paleo', 'High-Protein']
  const suggestedAllergens = ['Milk', 'Eggs', 'Peanuts', 'Tree Nuts', 'Soy', 'Wheat']

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-900">
      <form onSubmit={handleSubmit} className="bg-gray-700 p-8 rounded-lg shadow-md w-full max-w-4xl">
        <h2 className="text-2xl font-bold text-center mb-6 text-gray-200">Create Account</h2>

        <div className="grid grid-cols-2 gap-4">
          <input name="first_name" placeholder="First Name" onChange={handleChange} className="p-2 rounded bg-gray-600 text-white" required />
          <input name="last_name" placeholder="Last Name" onChange={handleChange} className="p-2 rounded bg-gray-600 text-white" required />
        </div>

        <input name="email" type="email" placeholder="Email" onChange={handleChange} className="w-full mt-3 p-2 rounded bg-gray-600 text-white" required />
        <input name="password" type="password" placeholder="Password" onChange={handleChange} className="w-full mt-3 p-2 rounded bg-gray-600 text-white" required />

        <input name="dob" type="date" onChange={handleChange} className="w-full mt-3 p-2 rounded bg-gray-600 text-white" required />

        <select name="gender" onChange={handleChange} className="w-full mt-3 p-2 rounded bg-gray-600 text-white" required>
          <option value="">Select Gender</option>
          <option value="male">Male</option>
          <option value="female">Female</option>
        </select>

        <div className="grid grid-cols-2 gap-4 mt-3">
          <input name="age" type="number" placeholder="Age" onChange={handleChange} className="p-2 rounded bg-gray-600 text-white" required />
          <input name="height_cm" type="number" placeholder="Height (cm)" onChange={handleChange} className="p-2 rounded bg-gray-600 text-white" required />
        </div>

        <div className="grid grid-cols-2 gap-4 mt-3">
          <input name="weight_kg" type="number" placeholder="Weight (kg)" onChange={handleChange} className="p-2 rounded bg-gray-600 text-white" required />
          <input name="sleep_target_hours" type="number" placeholder="Sleep Hrs" onChange={handleChange} className="p-2 rounded bg-gray-600 text-white" required />
        </div>

        <div className="grid grid-cols-2 gap-4 mt-3">
          <input name="calorie_target" type="number" placeholder="Calorie Target" onChange={handleChange} className="p-2 rounded bg-gray-600 text-white" required />
          <input name="hydration_goal_ml" type="number" placeholder="Water (ml)" onChange={handleChange} className="p-2 rounded bg-gray-600 text-white" required />
        </div>

        <label className="text-gray-300 mt-3 block">Dietary Preferences</label>
        <div className="flex flex-wrap gap-2 mb-2">
          {formData.dietary_preferences.map((item, i) => (
            <span key={i} className="flex items-center bg-blue-600 text-white px-2 py-1 rounded-full text-sm">
              {item}
              <button type="button" className="ml-2 text-red-200" onClick={() => removeItem('dietary_preferences', i)}>x</button>
            </span>
          ))}
        </div>

        <div className="flex gap-2">
          <input
            value={dietInput}
            onChange={(e) => setDietInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === ' ') {
                addItem('dietary_preferences', dietInput)
                setDietInput('')
              }
            }}
            placeholder="Add diet preference"
            className="p-2 rounded bg-gray-600 text-white w-full"
          />
        </div>

        <div className="flex gap-2 mt-2 flex-wrap">
          {suggestedDiets.map((d, i) => (
            <button key={i} type="button" onClick={() => addItem('dietary_preferences', d)} className="bg-gray-500 text-white px-2 py-1 rounded text-sm">{d}</button>
          ))}
        </div>

        <label className="text-gray-300 mt-4 block">Allergens</label>
        <div className="flex flex-wrap gap-2 mb-2">
          {formData.allergens.map((item, i) => (
            <span key={i} className="flex items-center bg-red-600 text-white px-2 py-1 rounded-full text-sm">
              {item}
              <button type="button" className="ml-2 text-yellow-200" onClick={() => removeItem('allergens', i)}>x</button>
            </span>
          ))}
        </div>

        <div className="flex gap-2">
          <input
            value={allergenInput}
            onChange={(e) => setAllergenInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === ' ') {
                addItem('allergens', allergenInput)
                setAllergenInput('')
              }
            }}
            placeholder="Add allergen"
            className="p-2 rounded bg-gray-600 text-white w-full"
          />
        </div>

        <div className="flex gap-2 mt-2 flex-wrap">
          {suggestedAllergens.map((a, i) => (
            <button key={i} type="button" onClick={() => addItem('allergens', a)} className="bg-gray-500 text-white px-2 py-1 rounded text-sm">{a}</button>
          ))}
        </div>

        <button className="w-full mt-6 bg-blue-600 py-2 rounded text-white">{status === 'loading' ? 'Creating...' : 'Sign Up'}</button>
        {status === 'success' && <p className="text-green-400 mt-3 text-center">Account created!</p>}
        {status === 'email-exists' && <p className="text-red-400 mt-3 text-center">Email already registered</p>}
        {status === 'error' && <p className="text-red-400 mt-3 text-center">Sign up failed. Please try again.</p>}
      </form>
    </div>
  )
}

export default SignUp