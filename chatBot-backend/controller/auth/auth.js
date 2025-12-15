import pool from "../../db.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";


export const signup = async (req, res) => {
  try {
    const {
      full_name,
      email,
      password,
      dob,
      gender,
      height_cm,
      weight_kg,
      sleep_target_hours,
      calorie_target,
      hydration_goal_ml,
      dietary_preferences,
      allergens
    } = req.body;

    // Validate input
    if (!full_name || !email || !password || !dob) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    // Check if user already exists
    const checkUser = await pool.query(
      "SELECT * FROM users WHERE email = $1",
      [email]
    );
    if (checkUser.rows.length > 0) {
      return res.status(400).json({ message: "Email already registered" });
    }

    // Hash password
    const hash = await bcrypt.hash(password, 10);

    // Calculate age from dob
    const age = new Date().getFullYear() - new Date(dob).getFullYear();

    // Insert user into DB
    const result = await pool.query(
      `INSERT INTO users 
      (full_name, email, password_hash, dob, gender, age, height_cm, weight_kg, sleep_target_hours, calorie_target, hydration_goal_ml, dietary_preferences, allergens, subscription_status)
      VALUES 
      ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,'free')
      RETURNING user_id, email, full_name`,
      [
        full_name,
        email,
        hash,
        dob,
        gender,
        age,
        height_cm,
        weight_kg,
        sleep_target_hours,
        calorie_target,
        hydration_goal_ml,
        JSON.stringify(dietary_preferences || []),
        JSON.stringify(allergens || [])
      ]
    );

    const user = result.rows[0];

    // Generate JWT token
    const token = jwt.sign(
      { user_id: user.user_id, email: user.email },
      process.env.SECRET_KEY,
      { expiresIn: "7d" }
    );

    return res.status(201).json({
      message: "User registered successfully",
      token,
      user
    });

  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

export const signin = async (req, res) => {
  try {
    const { email, password } = req.body;
    // Validate input
    if (!email || !password) {
      return res.status(400).json({ message: "Missing email or password" });
    }
    // Check if user exists
    const userResult = await pool.query(
      "SELECT * FROM users WHERE email = $1",
      [email]
    );


    if (userResult.rows.length === 0) {
      return res.status(400).json({ message: "Invalid email or password" });
    }
    const user = userResult.rows[0];
    // Compare password
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid password" });
    }

    if (user.is_deleted) {
      return res.status(403).json({
        message: "Your account has been deleted. Please contact support if this is a mistake.",
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      { user_id: user.user_id, email: user.email },
      process.env.SECRET_KEY,
      { expiresIn: "7d" }
    );
    return res.status(200).json({
      message: "Signin successful",
      token,
      user: {
        user_id: user.user_id,
        email: user.email,
        full_name: user.full_name
      }
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }

};

export const getProfile = async (req, res) => {
  try {
    const userId = req.user.userId;
    const result = await
      pool.query("SELECT user_id, full_name, email, dob, gender, age, height_cm, weight_kg, sleep_target_hours, calorie_target, hydration_goal_ml, dietary_preferences, allergens, subscription_status FROM users WHERE user_id = $1",
        [userId]
      );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }
    const user = result.rows[0];
    return res.status(200).json({ user });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const userId = req.user?.userId;
    const {
      full_name,
      email,
      dob,
      gender,
      age,
      height_cm,
      weight_kg,
      sleep_target_hours,
      calorie_target,
      hydration_goal_ml,
      dietary_preferences,
      allergens,
      subscription_status
    } = req.body;

    if (!userId) {
      return res.status(401).json({ message: "User not authenticated" });
    }

    const result = await pool.query(
      `UPDATE users
       SET 
         full_name = COALESCE($1, full_name),
         email = COALESCE($2, email),
         dob = COALESCE($3, dob),
         gender = COALESCE($4, gender),
         age = COALESCE($5, age),
         height_cm = COALESCE($6, height_cm),
         weight_kg = COALESCE($7, weight_kg),
         sleep_target_hours = COALESCE($8, sleep_target_hours),
         calorie_target = COALESCE($9, calorie_target),
         hydration_goal_ml = COALESCE($10, hydration_goal_ml),
         dietary_preferences = COALESCE($11, dietary_preferences),
         allergens = COALESCE($12, allergens),
         subscription_status = COALESCE($13, subscription_status)
       WHERE user_id = $14
       RETURNING *`,
      [
        full_name,
        email,
        dob,
        gender,
        age,
        height_cm,
        weight_kg,
        sleep_target_hours,
        calorie_target,
        hydration_goal_ml,
        dietary_preferences ? JSON.stringify(dietary_preferences) : null,
        allergens ? JSON.stringify(allergens) : null,
        subscription_status,
        userId
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({
      message: "Profile updated successfully",
      user: result.rows[0]
    });
  } catch (err) {
    console.error("updateProfile error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

export const signOut = async (req, res) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ error: "User not authenticated" });
    }

    await pool.query(
      `UPDATE users SET last_logout_at = NOW() WHERE user_id = $1`,
      [userId]
    );

    return res.status(200).json({
      message: "User logged out successfully",
    });
  } catch (error) {
    console.error("logOut error:", error);
    return res.status(500).json({ error: "Something went wrong while logging out" });
  }
};

export const deleteAccount = async (req, res) => {
  try {
    const userId = req.user?.userId;
    const { password } = req.body;

    if (!userId || !password) {
      return res.status(400).json({ error: "Password is required" });
    }

    const userResult = await pool.query(
      `SELECT password_hash FROM users WHERE user_id = $1`,
      [userId]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    const user = userResult.rows[0];

    const validPassword = await bcrypt.compare(password, user.password_hash);
    if (!validPassword) {
      return res.status(401).json({ error: "Invalid password" });
    }

    await pool.query(
      `UPDATE users SET is_deleted = true WHERE user_id = $1`,
      [userId]
    );

    return res.status(200).json({ message: "Account successfully deleted" });
  } catch (error) {
    console.error("deleteAccount error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

