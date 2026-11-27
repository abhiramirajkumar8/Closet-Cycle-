
import { useEffect, useState } from "react";
import api from "../api";
import { useAuth } from "../context/AuthContext";

export default function Requests() {
  const [requests, setRequests] = useState([]);
  const [error, setError] = useState("");
  const { user } = useAuth();

  const load = async () => {
    try {
      const { data } = await api.get("/requests");
      setRequests(data);
      setError("");
    } catch (e) {
      setError(
        e.response?.data?.message || "Could not load requests."
      );
    }
  };

  useEffect(() => {
    load();
  }, []);

  const respond = async (id, status) => {
    try {
      await api.patch(`/requests/${id}`, { status });
      await load();
    } catch (e) {
      setError(
        e.response?.data?.message || "Could not update request."
      );
    }
  };

  return (
    <div className="content-page">
      <div className="page-title-row">
        <div>
          <span className="eyebrow">KEEP THINGS MOVING</span>
          <h1>Requests</h1>
          <p className="muted">
            Track the items you've asked for and the interest in your listings.
          </p>
        </div>
      </div>

      {error && <div className="error-box">{error}</div>}

      {!requests.length ? (
        <div className="empty-state">
          <h3>No requests yet</h3>
          <p>
            When you request an item or someone responds to your listing,
            it will appear here.
          </p>
        </div>
      ) : (
        <div className="request-list">
          {requests.map((r) => {
            const isOwner =
              String(r.owner?._id) === String(user?.id);

            const isAdmin = user?.role === "admin";

            const canRespond = isOwner || isAdmin;

            return (
              <article className="request-card" key={r._id}>
                <img
                  src={
                    r.item?.imageUrl ||
                    "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=400"
                  }
                  alt=""
                />

                <div className="request-main">
                  <span className="eyebrow">
                    {r.action} REQUEST
                  </span>

                  <h3>{r.item?.title || "Listing removed"}</h3>

                  <p>{r.message || "No message added."}</p>

                  <small>
                    {r.requester?.name || "Member"} ·{" "}
                    {new Date(r.createdAt).toLocaleDateString()}
                  </small>
                </div>

                <div className="request-side">
                  <span className={`status-pill ${r.status}`}>
                    {r.status}
                  </span>

                  {r.status === "pending" && canRespond && (
                    <div className="request-actions">
                      <button
                        className="btn btn-dark btn-small"
                        onClick={() => respond(r._id, "accepted")}
                      >
                        Accept
                      </button>

                      <button
                        className="btn btn-outline btn-small"
                        onClick={() => respond(r._id, "declined")}
                      >
                        Decline
                      </button>
                    </div>
                  )}

                  {r.status === "pending" && !canRespond && (
                    <small className="muted">
                      Waiting for seller response
                    </small>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
