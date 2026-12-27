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
// items looks like { categoryId: { estimatedWeight: "5", ... } }
// Returns { categoryId: "error message" } for every item with a problem
export function validateWasteItems(items) {
  const errors = {};

  for (const [categoryId, item] of Object.entries(items)) {
    const weight = Number(item.estimatedWeight);

    if (item.estimatedWeight === "" || Number.isNaN(weight)) {
      errors[categoryId] = "Enter the estimated weight in kg";
    } else if (weight <= 0) {
      errors[categoryId] = "Weight must be greater than 0";
    } else if (weight > 1000) {
      errors[categoryId] = "Weight cannot be more than 1000 kg";
    }
  }

  return errors;
}

export function validatePickupInfo({ areaId, pickupAddress, preferredDate, preferredTimeSlot }) {
  const errors = {};

  if (!areaId) {
    errors.areaId = "Select your area";
  }

  if (!pickupAddress.trim()) {
    errors.pickupAddress = "Pickup address is required";
  }

  if (!preferredDate) {
    errors.preferredDate = "Select a pickup date";
  } else {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (new Date(preferredDate) < today) {
      errors.preferredDate = "Pickup date cannot be in the past";
    }
  }

  if (!preferredTimeSlot) {
    errors.preferredTimeSlot = "Select a time slot";
  }

  return errors;
}

// weights looks like { categoryId: "5.2" }
export function validateActualWeights(weights, items) {
  const errors = {};

  for (const item of items) {
    const value = weights[item.category];
    const weight = Number(value);

    if (value === undefined || value === "" || Number.isNaN(weight)) {
      errors[item.category] = "Enter the actual weight in kg";
    } else if (weight <= 0) {
      errors[item.category] = "Weight must be greater than 0";
    } else if (weight > 5000) {
      errors[item.category] = "This weight looks too large";
    }
  }

  return errors;
}

export function validateSchedule({ scheduledDate, scheduledTimeSlot }) {
  const errors = {};

  if (!scheduledDate) {
    errors.scheduledDate = "Select a pickup date";
  } else {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (new Date(scheduledDate) < today) {
      errors.scheduledDate = "Pickup date cannot be in the past";
    }
  }

  if (!scheduledTimeSlot) {
    errors.scheduledTimeSlot = "Select a time slot";
  }

  return errors;
}
export function validateRecycling({ recyclableWeight, nonRecyclableWeight }, actualWeight) {
  const errors = {};
  const recyclable = Number(recyclableWeight);
  const nonRecyclable = Number(nonRecyclableWeight);

  if (recyclableWeight === "" || Number.isNaN(recyclable)) {
    errors.recyclableWeight = "Enter the recyclable weight";
  } else if (recyclable < 0) {
    errors.recyclableWeight = "Weight cannot be negative";
  }

  if (nonRecyclableWeight === "" || Number.isNaN(nonRecyclable)) {
    errors.nonRecyclableWeight = "Enter the non-recyclable weight";
  } else if (nonRecyclable < 0) {
    errors.nonRecyclableWeight = "Weight cannot be negative";
  }

  // Recyclable + non-recyclable must equal the collected weight
  if (!errors.recyclableWeight && !errors.nonRecyclableWeight) {
    const total = Math.round((recyclable + nonRecyclable) * 100) / 100;

    if (total !== Math.round(actualWeight * 100) / 100) {
      errors.total = `The two weights must add up to ${actualWeight} kg`;
    }
  }

  return errors;
}
export function validateProfile({ name, phone }) {
  const errors = {};

  if (!name.trim()) {
    errors.name = "Full name is required";
  }

  // The phone number is optional, but it must be valid when it is filled in
  if (phone.trim() && !/^[0-9+\-\s]{8,15}$/.test(phone)) {
    errors.phone = "Enter a valid phone number";
  }

  return errors;
}