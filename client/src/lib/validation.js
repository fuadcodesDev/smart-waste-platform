// Each function returns an object of error messages.
// An empty object means everything is valid.

export function validateRegister({ name, email, phone, password }) {
  const errors = {};

  if (!name.trim()) {
    errors.name = "Full name is required";
  }

  if (!email.trim()) {
    errors.email = "Email is required";
  } else if (!/^\S+@\S+\.\S+$/.test(email)) {
    errors.email = "Enter a valid email address";
  }

  if (!phone.trim()) {
    errors.phone = "Phone number is required";
  } else if (!/^[0-9+\-\s]{8,15}$/.test(phone)) {
    errors.phone = "Enter a valid phone number";
  }

  if (!password) {
    errors.password = "Password is required";
  } else if (password.length < 8) {
    errors.password = "Password must be at least 8 characters";
  }

  return errors;
}

export function validateLogin({ email, password }) {
  const errors = {};

  if (!email.trim()) {
    errors.email = "Email is required";
  }

  if (!password) {
    errors.password = "Password is required";
  }

  return errors;
}

export function validateCategory({ name, description, pricePerKg, image }) {
  const errors = {};

  if (!name.trim()) {
    errors.name = "Category name is required";
  }

  if (!description.trim()) {
    errors.description = "Description is required";
  }

  if (pricePerKg === "" || Number.isNaN(Number(pricePerKg))) {
    errors.pricePerKg = "Price per kg is required";
  } else if (Number(pricePerKg) < 0) {
    errors.pricePerKg = "Price cannot be negative";
  }

  if (!image) {
    errors.image = "Category image is required";
  }

  return errors;


  
}
export function validateOperator({ name, email, phone, password }, isEditing = false) {
  const errors = {};

  if (!name.trim()) {
    errors.name = "Full name is required";
  }

  if (!phone.trim()) {
    errors.phone = "Phone number is required";
  } else if (!/^[0-9+\-\s]{8,15}$/.test(phone)) {
    errors.phone = "Enter a valid phone number";
  }

  // The email and password are only entered when creating an operator
  if (!isEditing) {
    if (!email.trim()) {
      errors.email = "Email is required";
    } else if (!/^\S+@\S+\.\S+$/.test(email)) {
      errors.email = "Enter a valid email address";
    }

    if (!password) {
      errors.password = "Temporary password is required";
    } else if (password.length < 8) {
      errors.password = "Password must be at least 8 characters";
    }
  }

  return errors;
}

export function validateArea({ name, city }) {
  const errors = {};

  if (!name.trim()) {
    errors.name = "Area name is required";
  }

  if (!city.trim()) {
    errors.city = "City or district is required";
  }

  return errors;
}