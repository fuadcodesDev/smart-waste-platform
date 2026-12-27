"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import { apiFetch } from "@/lib/api";
import { TIME_SLOTS } from "@/lib/constants";
import { formatDate, formatMoney } from "@/lib/format";
import { validateSchedule, validateActualWeights } from "@/lib/validation";
import StatusBadge from "@/components/StatusBadge";
import RequestTimeline from "@/components/RequestTimeline";
import ImageUpload from "@/components/ImageUpload";

export default function OperatorRequestPage() {
  const { id } = useParams();

  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  // Schedule form
  const [schedule, setSchedule] = useState({ scheduledDate: "", scheduledTimeSlot: "" });
  const [scheduleErrors, setScheduleErrors] = useState({});
  const [savingSchedule, setSavingSchedule] = useState(false);

  // Collection form
  const [weights, setWeights] = useState({});
  const [weightErrors, setWeightErrors] = useState({});
  const [notes, setNotes] = useState("");
  const [proof, setProof] = useState({ url: "", publicId: "" });
  const [confirmCollect, setConfirmCollect] = useState(false);
  const [savingCollection, setSavingCollection] = useState(false);

  const today = new Date().toISOString().split("T")[0];

  useEffect(() => {
    async function loadRequest() {
      try {
        const data = await apiFetch(`/api/operator/requests/${id}`);
        setRequest(data.request);

        // Start the schedule form with the customer's preferred date and slot
        setSchedule({
          scheduledDate: (data.request.scheduledDate || data.request.preferredDate).split("T")[0],
          scheduledTimeSlot: data.request.scheduledTimeSlot || data.request.preferredTimeSlot,
        });
      } catch (error) {
        setNotFound(true);
      }

      setLoading(false);
    }

    loadRequest();
  }, [id]);

  async function handleSchedule(event) {
    event.preventDefault();

    const errors = validateSchedule(schedule);
    setScheduleErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSavingSchedule(true);

    try {
      const data = await apiFetch(`/api/operator/requests/${id}/schedule`, {
        method: "PATCH",
        body: JSON.stringify(schedule),
      });
      setRequest(data.request);
      toast.success(data.message);
    } catch (error) {
      toast.error(error.message);
    }

    setSavingSchedule(false);
  }

  // Check the weights, then ask for confirmation
  function handleCollectClick(event) {
    event.preventDefault();

    const errors = validateActualWeights(weights, request.items);
    setWeightErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setConfirmCollect(true);
  }

  async function handleCollect() {
    setSavingCollection(true);

    try {
      const data = await apiFetch(`/api/operator/requests/${id}/collect`, {
        method: "PATCH",
        body: JSON.stringify({
          weights,
          notes,
          proofImage: proof.url,
          proofImagePublicId: proof.publicId,
        }),
      });
      setRequest(data.request);
      setConfirmCollect(false);
      toast.success(data.message);
    } catch (error) {
      toast.error(error.message);
      setConfirmCollect(false);
    }

    setSavingCollection(false);
  }

  if (loading) {
    return <div className="skeleton h-96 w-full"></div>;
  }

  if (notFound) {
    return (
      <div className="space-y-3">
        <h1 className="text-2xl font-bold">Request not found</h1>
        <p>This request does not exist, or it is assigned to another operator.</p>
        <Link href="/operator/requests" className="btn btn-success">
          Back to my requests
        </Link>
      </div>
    );
  }

  const canSchedule = ["APPROVED", "SCHEDULED"].includes(request.status);
  const canCollect = request.status === "SCHEDULED";

  return (
    <div className="space-y-6">
      {/* Heading */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/operator/requests" className="text-sm link">
            ← Back to my requests
          </Link>
          <h1 className="mt-1 text-2xl font-bold">{request.requestNumber}</h1>
        </div>

        <div className="flex gap-2">
          <StatusBadge status={request.status} />
          <StatusBadge status={request.paymentStatus} />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Step 1: request information */}
          <div className="card bg-base-100 shadow-sm">
            <div className="card-body space-y-2 text-sm">
              <h2 className="card-title">Request information</h2>
              <p>
                <b>Customer:</b> {request.customer.name} ({request.customer.phone || "no phone"})
              </p>
              <p>
                <b>Address:</b> {request.pickupAddress}, {request.areaName}, {request.city}
              </p>
              <p>
                <b>Preferred:</b> {formatDate(request.preferredDate)}, {request.preferredTimeSlot}
              </p>
              {request.instructions && (
                <p>
                  <b>Customer instructions:</b> {request.instructions}
                </p>
              )}

              <div className="overflow-x-auto pt-2">
                <table className="table table-sm">
                  <thead>
                    <tr>
                      <th>Category</th>
                      <th>Estimated</th>
                      <th>Actual</th>
                      <th>Photo</th>
                    </tr>
                  </thead>
                  <tbody>
                    {request.items.map((item) => (
                      <tr key={item.category}>
                        <td>
                          {item.categoryName}
                          {item.description && (
                            <p className="text-xs opacity-70">{item.description}</p>
                          )}
                        </td>
                        <td>{item.estimatedWeight} kg</td>
                        <td>{item.actualWeight !== null ? `${item.actualWeight} kg` : "-"}</td>
                        <td>
                          {item.image ? (
                            <img
                              src={item.image}
                              alt={item.categoryName}
                              className="h-12 w-12 rounded object-cover"
                            />
                          ) : (
                            "-"
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Step 2: schedule */}
          {canSchedule && (
            <form onSubmit={handleSchedule} className="card bg-base-100 shadow-sm">
              <div className="card-body">
                <h2 className="card-title">Confirm pickup schedule</h2>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="label">Pickup date</label>
                    <input
                      type="date"
                      min={today}
                      value={schedule.scheduledDate}
                      onChange={(event) =>
                        setSchedule({ ...schedule, scheduledDate: event.target.value })
                      }
                      className="input input-bordered w-full"
                    />
                    {scheduleErrors.scheduledDate && (
                      <p className="text-error text-sm">{scheduleErrors.scheduledDate}</p>
                    )}
                  </div>

                  <div>
                    <label className="label">Time slot</label>
                    <select
                      value={schedule.scheduledTimeSlot}
                      onChange={(event) =>
                        setSchedule({ ...schedule, scheduledTimeSlot: event.target.value })
                      }
                      className="select select-bordered w-full"
                    >
                      <option value="">Select a time slot</option>
                      {TIME_SLOTS.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                    {scheduleErrors.scheduledTimeSlot && (
                      <p className="text-error text-sm">{scheduleErrors.scheduledTimeSlot}</p>
                    )}
                  </div>
                </div>

                <div className="card-actions justify-end">
                  <button type="submit" className="btn btn-success" disabled={savingSchedule}>
                    {savingSchedule
                      ? "Saving..."
                      : request.status === "SCHEDULED"
                      ? "Update schedule"
                      : "Save schedule"}
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* Step 3: record the collection */}
          {canCollect && (
            <form onSubmit={handleCollectClick} className="card bg-base-100 shadow-sm">
              <div className="card-body">
                <h2 className="card-title">Record waste collection</h2>
                <p className="text-sm opacity-80">
                  Enter the real weight for every category. The fee is calculated
                  automatically from these weights.
                </p>

                <div className="space-y-3">
                  {request.items.map((item) => (
                    <div key={item.category}>
                      <label className="label">
                        {item.categoryName} actual weight (kg)
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="0.1"
                        value={weights[item.category] ?? ""}
                        onChange={(event) =>
                          setWeights({ ...weights, [item.category]: event.target.value })
                        }
                        className="input input-bordered w-full sm:max-w-xs"
                      />
                      {weightErrors[item.category] && (
                        <p className="text-error text-sm">{weightErrors[item.category]}</p>
                      )}
                    </div>
                  ))}
                </div>

                <div>
                  <label className="label">Collection proof photo (optional)</label>
                  <ImageUpload value={proof.url} onChange={setProof} />
                </div>

                <div>
                  <label className="label">Collection notes (optional)</label>
                  <textarea
                    value={notes}
                    onChange={(event) => setNotes(event.target.value)}
                    rows={3}
                    className="textarea textarea-bordered w-full"
                  />
                </div>

                <div className="card-actions justify-end">
                  <button type="submit" className="btn btn-success">
                    Save collection
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* After collection: show the result */}
          {request.finalFee !== null && (
            <div className="card bg-base-100 shadow-sm">
              <div className="card-body space-y-1 text-sm">
                <h2 className="card-title">Collection result</h2>
                <p>
                  <b>Collected on:</b> {formatDate(request.collectedAt)}
                </p>
                {request.collectionNotes && (
                  <p>
                    <b>Notes:</b> {request.collectionNotes}
                  </p>
                )}
                {request.collectionProofImage && (
                  <img
                    src={request.collectionProofImage}
                    alt="Collection proof"
                    className="mt-2 h-40 w-40 rounded-lg object-cover"
                  />
                )}
                <p className="pt-2 text-base">
                  <b>Final fee:</b> {formatMoney(request.finalFee)}
                </p>
              </div>
            </div>
          )}

          {/* Once the request is paid, the next step is recycling */}
          {["PAID", "COMPLETED"].includes(request.status) && (
            <div className="card bg-base-100 shadow-sm">
              <div className="card-body items-start">
                <h2 className="card-title">Recycling</h2>
                <Link
                  href={`/operator/recycling/${request._id}`}
                  className="btn btn-success btn-sm"
                >
                  {request.status === "PAID" ? "Record recycling" : "View recycling summary"}
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Side column */}
        <div className="space-y-6">
          <div className="card bg-base-100 shadow-sm">
            <div className="card-body space-y-1 text-sm">
              <h2 className="card-title">Schedule</h2>
              <p>
                {request.scheduledDate
                  ? `${formatDate(request.scheduledDate)}, ${request.scheduledTimeSlot}`
                  : "Not scheduled yet"}
              </p>
            </div>
          </div>

          <div className="card bg-base-100 shadow-sm">
            <div className="card-body">
              <h2 className="card-title mb-2">Progress</h2>
              <RequestTimeline timeline={request.timeline} />
            </div>
          </div>
        </div>
      </div>

      {/* Confirm before saving the weights */}
      {confirmCollect && (
        <div className="modal modal-open">
          <div className="modal-box">
            <h3 className="text-lg font-bold">Save this collection?</h3>
            <p className="py-3">
              The weights cannot be changed after saving, and the customer will be
              asked to pay the calculated fee.
            </p>
            <div className="modal-action">
              <button onClick={() => setConfirmCollect(false)} className="btn">
                Go back
              </button>
              <button
                onClick={handleCollect}
                disabled={savingCollection}
                className="btn btn-success"
              >
                {savingCollection ? "Saving..." : "Yes, save"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}