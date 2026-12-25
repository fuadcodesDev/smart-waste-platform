"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { apiFetch } from "@/lib/api";
import { TIME_SLOTS } from "@/lib/constants";
import { validateWasteItems, validatePickupInfo } from "@/lib/validation";
import ImageUpload from "@/components/ImageUpload";

const stepNames = ["Categories", "Quantities", "Pickup", "Review"];

export default function RequestForm() {
  const [categories, setCategories] = useState([]);
  const [areas, setAreas] = useState([]);
  const [loadingData, setLoadingData] = useState(true);

  const [step, setStep] = useState(1);

  // selected looks like { categoryId: { estimatedWeight, description, image, imagePublicId } }
  const [selected, setSelected] = useState({});
  const [itemErrors, setItemErrors] = useState({});

  const [pickup, setPickup] = useState({
    areaId: "",
    pickupAddress: "",
    preferredDate: "",
    preferredTimeSlot: "",
    instructions: "",
  });
  const [pickupErrors, setPickupErrors] = useState({});

  const [submitting, setSubmitting] = useState(false);
  const [createdRequest, setCreatedRequest] = useState(null);

  // Load the active categories and areas once
  useEffect(() => {
    async function loadData() {
      try {
        const [categoryData, areaData] = await Promise.all([
          apiFetch("/api/categories"),
          apiFetch("/api/areas"),
        ]);
        setCategories(categoryData.categories);
        setAreas(areaData.areas);
      } catch (error) {
        toast.error(error.message);
      }

      setLoadingData(false);
    }

    loadData();
  }, []);

  const selectedIds = Object.keys(selected);
  const today = new Date().toISOString().split("T")[0];

  // Estimated fee = sum of (weight x price per kg)
  function getLineTotal(category) {
    const weight = Number(selected[category._id]?.estimatedWeight) || 0;
    return weight * category.pricePerKg;
  }

  const selectedCategories = categories.filter((category) => selected[category._id]);
  const estimatedFee = selectedCategories.reduce(
    (total, category) => total + getLineTotal(category),
    0
  );

  function toggleCategory(id) {
    const copy = { ...selected };

    if (copy[id]) {
      delete copy[id];
    } else {
      copy[id] = { estimatedWeight: "", description: "", image: "", imagePublicId: "" };
    }

    setSelected(copy);
  }

  function updateItem(id, field, value) {
    setSelected({ ...selected, [id]: { ...selected[id], [field]: value } });
  }

  function handlePickupChange(event) {
    setPickup({ ...pickup, [event.target.name]: event.target.value });
  }

  function goNext() {
    if (step === 1) {
      if (selectedIds.length === 0) {
        toast.error("Select at least one waste category");
        return;
      }
    }

    if (step === 2) {
      const errors = validateWasteItems(selected);
      setItemErrors(errors);
      if (Object.keys(errors).length > 0) return;
    }

    if (step === 3) {
      const errors = validatePickupInfo(pickup);
      setPickupErrors(errors);
      if (Object.keys(errors).length > 0) return;
    }

    setStep(step + 1);
  }

  async function handleSubmit() {
    setSubmitting(true);

    const body = {
      items: selectedIds.map((id) => ({
        categoryId: id,
        estimatedWeight: Number(selected[id].estimatedWeight),
        description: selected[id].description,
        image: selected[id].image,
        imagePublicId: selected[id].imagePublicId,
      })),
      ...pickup,
    };

    try {
      const data = await apiFetch("/api/requests", {
        method: "POST",
        body: JSON.stringify(body),
      });
      setCreatedRequest(data.request);
    } catch (error) {
      toast.error(error.message);
    }

    setSubmitting(false);
  }

  function startAnother() {
    setSelected({});
    setPickup({
      areaId: "",
      pickupAddress: "",
      preferredDate: "",
      preferredTimeSlot: "",
      instructions: "",
    });
    setCreatedRequest(null);
    setStep(1);
  }

  if (loadingData) {
    return <div className="skeleton h-64 w-full"></div>;
  }

  // Confirmation message after submitting
  if (createdRequest) {
    return (
      <div className="card bg-base-100 shadow-md">
        <div className="card-body items-center text-center">
          <h2 className="text-2xl font-bold text-success">Request submitted!</h2>
          <p>
            Your request number is <b>{createdRequest.requestNumber}</b>.
          </p>
          <p className="text-sm opacity-80">
            An admin will review it and assign an operator. You will see updates in
            your requests list.
          </p>
          <div className="card-actions mt-3">
            <button onClick={startAnother} className="btn">
              Make another request
            </button>
            <Link href="/dashboard/requests" className="btn btn-success">
              View my requests
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Step indicator */}
      <ul className="steps w-full">
        {stepNames.map((name, index) => (
          <li key={name} className={`step ${step > index ? "step-success" : ""}`}>
            {name}
          </li>
        ))}
      </ul>

      <div className="card bg-base-100 shadow-md">
        <div className="card-body">
          {/* Step 1: categories */}
          {step === 1 && (
            <>
              <h2 className="text-xl font-bold">Select waste categories</h2>
              <p className="text-sm opacity-80">You can choose more than one.</p>

              {categories.length === 0 && <p>No categories are available right now.</p>}

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {categories.map((category) => {
                  const isSelected = Boolean(selected[category._id]);

                  return (
                    <button
                      type="button"
                      key={category._id}
                      onClick={() => toggleCategory(category._id)}
                      className={`overflow-hidden rounded-lg border-2 text-left transition ${
                        isSelected ? "border-success bg-success/10" : "border-base-300"
                      }`}
                    >
                      <img
                        src={category.image}
                        alt={category.name}
                        className="h-32 w-full object-cover"
                      />
                      <div className="p-3">
                        <p className="font-semibold">{category.name}</p>
                        <p className="text-sm opacity-80">৳{category.pricePerKg} per kg</p>
                        {isSelected && (
                          <span className="badge badge-success mt-2">Selected</span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {/* Step 2: quantities */}
          {step === 2 && (
            <>
              <h2 className="text-xl font-bold">Estimated quantities</h2>
              <p className="text-sm opacity-80">
                This weight is only an estimate. The operator will record the real
                weight after collection.
              </p>

              <div className="space-y-4">
                {selectedCategories.map((category) => (
                  <div key={category._id} className="rounded-lg border border-base-300 p-4">
                    <p className="mb-3 font-semibold">
                      {category.name}{" "}
                      <span className="text-sm font-normal opacity-70">
                        (৳{category.pricePerKg} per kg)
                      </span>
                    </p>

                    <div className="space-y-3">
                      <div>
                        <label className="label">Estimated weight (kg)</label>
                        <input
                          type="number"
                          min="0"
                          step="0.1"
                          value={selected[category._id].estimatedWeight}
                          onChange={(event) =>
                            updateItem(category._id, "estimatedWeight", event.target.value)
                          }
                          className="input input-bordered w-full sm:max-w-xs"
                        />
                        {itemErrors[category._id] && (
                          <p className="text-error text-sm">{itemErrors[category._id]}</p>
                        )}
                      </div>

                      <div>
                        <label className="label">Description (optional)</label>
                        <textarea
                          value={selected[category._id].description}
                          onChange={(event) =>
                            updateItem(category._id, "description", event.target.value)
                          }
                          rows={2}
                          className="textarea textarea-bordered w-full"
                        />
                      </div>

                      <div>
                        <label className="label">Waste photo (optional)</label>
                        <ImageUpload
                          value={selected[category._id].image}
                          onChange={(image) => {
                            setSelected((current) => ({
                              ...current,
                              [category._id]: {
                                ...current[category._id],
                                image: image.url,
                                imagePublicId: image.publicId,
                              },
                            }));
                          }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* Step 3: pickup information */}
          {step === 3 && (
            <>
              <h2 className="text-xl font-bold">Pickup information</h2>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label">Area</label>
                  <select
                    name="areaId"
                    value={pickup.areaId}
                    onChange={handlePickupChange}
                    className="select select-bordered w-full"
                  >
                    <option value="">Select your area</option>
                    {areas.map((area) => (
                      <option key={area._id} value={area._id}>
                        {area.name}, {area.city}
                      </option>
                    ))}
                  </select>
                  {pickupErrors.areaId && (
                    <p className="text-error text-sm">{pickupErrors.areaId}</p>
                  )}
                </div>

                <div>
                  <label className="label">Preferred time slot</label>
                  <select
                    name="preferredTimeSlot"
                    value={pickup.preferredTimeSlot}
                    onChange={handlePickupChange}
                    className="select select-bordered w-full"
                  >
                    <option value="">Select a time slot</option>
                    {TIME_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                  {pickupErrors.preferredTimeSlot && (
                    <p className="text-error text-sm">{pickupErrors.preferredTimeSlot}</p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label className="label">Pickup address</label>
                  <textarea
                    name="pickupAddress"
                    value={pickup.pickupAddress}
                    onChange={handlePickupChange}
                    rows={2}
                    className="textarea textarea-bordered w-full"
                  />
                  {pickupErrors.pickupAddress && (
                    <p className="text-error text-sm">{pickupErrors.pickupAddress}</p>
                  )}
                </div>

                <div>
                  <label className="label">Preferred pickup date</label>
                  <input
                    type="date"
                    name="preferredDate"
                    min={today}
                    value={pickup.preferredDate}
                    onChange={handlePickupChange}
                    className="input input-bordered w-full"
                  />
                  {pickupErrors.preferredDate && (
                    <p className="text-error text-sm">{pickupErrors.preferredDate}</p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label className="label">Additional instructions (optional)</label>
                  <textarea
                    name="instructions"
                    value={pickup.instructions}
                    onChange={handlePickupChange}
                    rows={2}
                    className="textarea textarea-bordered w-full"
                  />
                </div>
              </div>
            </>
          )}

          {/* Step 4: review */}
          {step === 4 && (
            <>
              <h2 className="text-xl font-bold">Review your request</h2>

              <div className="overflow-x-auto">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Category</th>
                      <th>Estimated weight</th>
                      <th>Unit price</th>
                      <th className="text-right">Estimated fee</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedCategories.map((category) => (
                      <tr key={category._id}>
                        <td>{category.name}</td>
                        <td>{selected[category._id].estimatedWeight} kg</td>
                        <td>৳{category.pricePerKg}/kg</td>
                        <td className="text-right">৳{getLineTotal(category).toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr>
                      <th colSpan={3} className="text-right">
                        Estimated total
                      </th>
                      <th className="text-right">৳{estimatedFee.toFixed(2)}</th>
                    </tr>
                  </tfoot>
                </table>
              </div>

              <div className="space-y-1 text-sm">
                <p>
                  <b>Address:</b> {pickup.pickupAddress}
                </p>
                <p>
                  <b>Area:</b>{" "}
                  {areas.find((area) => area._id === pickup.areaId)?.name},{" "}
                  {areas.find((area) => area._id === pickup.areaId)?.city}
                </p>
                <p>
                  <b>Preferred date:</b> {pickup.preferredDate}
                </p>
                <p>
                  <b>Time slot:</b> {pickup.preferredTimeSlot}
                </p>
                {pickup.instructions && (
                  <p>
                    <b>Instructions:</b> {pickup.instructions}
                  </p>
                )}
              </div>

              <p className="text-sm opacity-70">
                The final fee is calculated from the real weight after collection.
              </p>
            </>
          )}

          {/* Buttons */}
          <div className="mt-4 flex justify-between">
            <button
              type="button"
              onClick={() => setStep(step - 1)}
              disabled={step === 1 || submitting}
              className="btn"
            >
              Back
            </button>

            {step < 4 ? (
              <button type="button" onClick={goNext} className="btn btn-success">
                Next
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={submitting}
                className="btn btn-success"
              >
                {submitting ? "Submitting..." : "Submit request"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}