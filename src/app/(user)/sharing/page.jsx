"use client";
import React, { useState } from "react";

const initialSharedTours = [
  {
    id: 1,
    hostName: "Tanvir Ahmed",
    hostBadge: "Verified Traveler",
    destination: "Sajek Valley & Khagrachari",
    date: "Dec 18 – Dec 20, 2026",
    duration: "3 Days, 2 Nights",
    seatsTotal: 4,
    seatsAvailable: 2,
    costPerPerson: "৳4,500",
    note: "Looking for 2 chill travel buddies to split a Chander Gari (jeep) and resort room from Khagrachari.",
    requested: false,
  },
  {
    id: 2,
    hostName: "Nusrat Jahan",
    hostBadge: "Solo Explorer",
    destination: "Sylhet & Ratargul Swamp Forest",
    date: "Dec 25 – Dec 27, 2026",
    duration: "3 Days, 2 Nights",
    seatsTotal: 3,
    seatsAvailable: 1,
    costPerPerson: "৳3,800",
    note: "Female travelers preferred. Planning to cover Jaflong, Lalakhal, and Ratargul on a budget.",
    requested: false,
  },
  {
    id: 3,
    hostName: "Rafiul Islam",
    hostBadge: "Frequent Host",
    destination: "Bandarban (Nilgiri & Bogalake)",
    date: "Jan 04 – Jan 07, 2027",
    duration: "4 Days, 3 Nights",
    seatsTotal: 5,
    seatsAvailable: 3,
    costPerPerson: "৳6,200",
    note: "Trekking-friendly group. Transport and guide cost will be divided equally among everyone.",
    requested: false,
  },
];

export default function TourSharingSection() {
  const [tours, setTours] = useState(initialSharedTours);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [proposeModalTour, setProposeModalTour] = useState(null);
  const [proposalMessage, setProposalMessage] = useState("");

  const [newPost, setNewPost] = useState({
    hostName: "",
    destination: "",
    date: "",
    duration: "",
    seatsAvailable: 2,
    costPerPerson: "",
    note: "",
  });

  const handleCreatePost = (e) => {
    e.preventDefault();
    const createdTour = {
      id: Date.now(),
      hostName: newPost.hostName || "Solo Traveler",
      hostBadge: "New Host",
      destination: newPost.destination,
      date: newPost.date,
      duration: newPost.duration || "2 Days, 1 Night",
      seatsTotal: Number(newPost.seatsAvailable) + 1,
      seatsAvailable: Number(newPost.seatsAvailable),
      costPerPerson: newPost.costPerPerson,
      note: newPost.note,
      requested: false,
    };

    setTours([createdTour, ...tours]);
    setNewPost({
      hostName: "",
      destination: "",
      date: "",
      duration: "",
      seatsAvailable: 2,
      costPerPerson: "",
      note: "",
    });
    setShowCreateForm(false);
  };

  const handleSendProposal = (e) => {
    e.preventDefault();
    setTours(
      tours.map((tour) =>
        tour.id === proposeModalTour.id ? { ...tour, requested: true } : tour,
      ),
    );
    setProposalMessage("");
    setProposeModalTour(null);
  };

  return (
    <section id="sharing" className="py-16 px-4 bg-white">
      <div className="max-w-6xl mx-auto">
        {/* Section Header + Create Button */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <div className="max-w-2xl">
            <span className="text-sm font-semibold uppercase tracking-wider text-[#A1CB35]">
              Share & Save Together
            </span>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mt-2">
              Find a Travel Buddy or Share Your Tour
            </h2>
            <p className="text-[#5e5e5e] mt-3">
              Traveling solo? Post your upcoming trip to split transport and
              hotel costs, or send a request to join an existing group.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowCreateForm(!showCreateForm)}
            className="self-start md:self-auto px-6 py-3.5 rounded-xl bg-[#A1CB35] hover:bg-[#8eb52b] text-white font-semibold transition-colors duration-200 cursor-pointer shrink-0"
          >
            {showCreateForm ? "Close Form" : "+ Post a Shared Tour"}
          </button>
        </div>

        {/* Collapsible Create Tour Sharing Form */}
        {showCreateForm && (
          <form
            onSubmit={handleCreatePost}
            className="bg-[#f9faf7] p-6 md:p-8 rounded-2xl border border-[#A1CB35]/40 mb-12"
          >
            <h3 className="text-xl font-bold text-gray-800 mb-6">
              Create a Tour Sharing Post
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-[#5e5e5e] mb-1">
                  Your Name
                </label>
                <input
                  type="text"
                  placeholder="e.g., Sajib Hasan"
                  value={newPost.hostName}
                  onChange={(e) =>
                    setNewPost({ ...newPost, hostName: e.target.value })
                  }
                  className="w-full px-4 py-2.5 rounded-xl bg-white border border-gray-200 focus:outline-none focus:border-[#A1CB35]"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#5e5e5e] mb-1">
                  Destination
                </label>
                <input
                  type="text"
                  placeholder="e.g., Cox's Bazar Marine Drive"
                  value={newPost.destination}
                  onChange={(e) =>
                    setNewPost({ ...newPost, destination: e.target.value })
                  }
                  className="w-full px-4 py-2.5 rounded-xl bg-white border border-gray-200 focus:outline-none focus:border-[#A1CB35]"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#5e5e5e] mb-1">
                  Travel Dates
                </label>
                <input
                  type="text"
                  placeholder="e.g., Jan 15 – Jan 18, 2027"
                  value={newPost.date}
                  onChange={(e) =>
                    setNewPost({ ...newPost, date: e.target.value })
                  }
                  className="w-full px-4 py-2.5 rounded-xl bg-white border border-gray-200 focus:outline-none focus:border-[#A1CB35]"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#5e5e5e] mb-1">
                  Duration
                </label>
                <input
                  type="text"
                  placeholder="e.g., 3 Days, 2 Nights"
                  value={newPost.duration}
                  onChange={(e) =>
                    setNewPost({ ...newPost, duration: e.target.value })
                  }
                  className="w-full px-4 py-2.5 rounded-xl bg-white border border-gray-200 focus:outline-none focus:border-[#A1CB35]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#5e5e5e] mb-1">
                  Open Seats for Buddies
                </label>
                <input
                  type="number"
                  min="1"
                  max="15"
                  value={newPost.seatsAvailable}
                  onChange={(e) =>
                    setNewPost({ ...newPost, seatsAvailable: e.target.value })
                  }
                  className="w-full px-4 py-2.5 rounded-xl bg-white border border-gray-200 focus:outline-none focus:border-[#A1CB35]"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#5e5e5e] mb-1">
                  Est. Cost Per Person
                </label>
                <input
                  type="text"
                  placeholder="e.g., ৳4,000"
                  value={newPost.costPerPerson}
                  onChange={(e) =>
                    setNewPost({ ...newPost, costPerPerson: e.target.value })
                  }
                  className="w-full px-4 py-2.5 rounded-xl bg-white border border-gray-200 focus:outline-none focus:border-[#A1CB35]"
                  required
                />
              </div>
            </div>

            <div className="mb-5">
              <label className="block text-sm font-medium text-[#5e5e5e] mb-1">
                Trip Plan & Partner Preference
              </label>
              <textarea
                rows="3"
                placeholder="Share what costs will be split (jeep, boat, hotel) and any preferences..."
                value={newPost.note}
                onChange={(e) =>
                  setNewPost({ ...newPost, note: e.target.value })
                }
                className="w-full px-4 py-2.5 rounded-xl bg-white border border-gray-200 focus:outline-none focus:border-[#A1CB35]"
                required
              />
            </div>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowCreateForm(false)}
                className="px-5 py-2.5 rounded-xl border border-gray-300 text-[#5e5e5e] hover:bg-gray-100 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-[#A1CB35] hover:bg-[#8eb52b] text-white font-semibold transition-colors cursor-pointer"
              >
                Publish Tour Post
              </button>
            </div>
          </form>
        )}

        {/* Shared Tours Grid */}
        {/* Shared Tours Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {tours.map((tour) => (
            <div
              key={tour.id}
              className="flex flex-col justify-between bg-white rounded-2xl border border-gray-200 p-6 hover:border-[#A1CB35] transition-colors duration-200 shadow-xs"
            >
              <div>
                {/* Host Info & Seat Badge */}
                <div className="flex items-center justify-between gap-2 mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#A1CB35]/20 text-[#6e8f1d] font-bold flex items-center justify-center">
                      {tour.hostName.charAt(0)}
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-800 text-sm">
                        {tour.hostName}
                      </h4>
                      <span className="text-xs text-[#5e5e5e]">
                        {tour.hostBadge}
                      </span>
                    </div>
                  </div>

                  <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#A1CB35]/15 text-[#6e8f1d]">
                    {tour.seatsAvailable}{" "}
                    {tour.seatsAvailable === 1 ? "Seat" : "Seats"} Left
                  </span>
                </div>

                {/* Destination & Date */}
                <h3 className="text-xl font-bold text-gray-800 mb-1">
                  {tour.destination}
                </h3>
                <p className="text-sm font-medium text-[#A1CB35] mb-4">
                  {tour.date} • {tour.duration}
                </p>

                {/* Description */}
                <p className="text-sm text-[#5e5e5e] leading-relaxed mb-6">
                  {tour.note}
                </p>
              </div>

              {/* Footer: Split Cost + Propose Action */}
              <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
                <div>
                  <span className="block text-xs text-[#5e5e5e]">
                    Est. Split Cost
                  </span>
                  <span className="text-lg font-bold text-gray-800">
                    {tour.costPerPerson}
                  </span>
                </div>

                {tour.requested ? (
                  <button
                    type="button"
                    disabled
                    className="px-4 py-2.5 rounded-xl bg-gray-100 text-[#5e5e5e] text-sm font-semibold cursor-not-allowed"
                  >
                    Proposal Sent ✓
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setProposeModalTour(tour)}
                    className="px-4 py-2.5 rounded-xl bg-[#A1CB35] hover:bg-[#8eb52b] text-white text-sm font-semibold transition-colors cursor-pointer"
                  >
                    Propose to Join
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Propose to Join Modal */}
        {proposeModalTour && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-lg">
              <h3 className="text-xl font-bold text-gray-800">
                Propose to Join {proposeModalTour.hostName}
              </h3>
              <p className="text-sm text-[#5e5e5e] mt-1 mb-4">
                Trip:{" "}
                <span className="font-semibold">
                  {proposeModalTour.destination}
                </span>{" "}
                ({proposeModalTour.date})
              </p>

              <form onSubmit={handleSendProposal}>
                <label className="block text-sm font-medium text-[#5e5e5e] mb-2">
                  Introduce yourself & how many seats you need
                </label>
                <textarea
                  rows="4"
                  placeholder="Hi! I'm interested in joining your trip. I'm traveling from Dhaka and would love to split the transport cost..."
                  value={proposalMessage}
                  onChange={(e) => setProposalMessage(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#A1CB35] mb-4"
                  required
                />

                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setProposeModalTour(null)}
                    className="px-4 py-2 rounded-xl border border-gray-200 text-sm text-[#5e5e5e] hover:bg-gray-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-[#A1CB35] hover:bg-[#8eb52b] text-white text-sm font-semibold cursor-pointer"
                  >
                    Send Proposal
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
