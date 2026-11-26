import { useState, useEffect, useMemo } from 'react'
import {
  Plus, Search, Edit2, Trash2, Star, CheckCircle, X, UploadCloud,
  MessageSquare, RefreshCw, AlertTriangle
} from 'lucide-react'
import feedbackService from '../../../services/feedbackService'
import { useShop } from '../../../context/ShopContext'

export default function FeedbacksTab() {
  const { showToast } = useShop()
  const [feedbacks, setFeedbacks] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  // Add / Edit Modal State
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingFeedback, setEditingFeedback] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    note: '',
    avatar: '',
    rating: 5,
    designation: 'Verified Buyer',
  })
  const [submitting, setSubmitting] = useState(false)

  // Delete Confirmation Modal State
  const [feedbackToDelete, setFeedbackToDelete] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)

  // Fetch all feedbacks for admin
  const fetchFeedbacks = async () => {
    setLoading(true)
    try {
      const res = await feedbackService.getAllFeedbacksAdmin()
      const list = res?.data?.data?.feedbacks || res?.data?.feedbacks || []
      setFeedbacks(list)
    } catch (err) {
      showToast(err.message || 'Failed to load feedbacks', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchFeedbacks()
  }, [])

  // Open modal for Create
  const handleOpenCreate = () => {
    setEditingFeedback(null)
    setFormData({
      name: '',
      note: '',
      avatar: '',
      rating: 5,
      designation: 'Verified Buyer',
    })
    setIsModalOpen(true)
  }

  // Open modal for Edit
  const handleOpenEdit = (fb) => {
    setEditingFeedback(fb)
    setFormData({
      name: fb.name || '',
      note: fb.note || '',
      avatar: fb.avatar || '',
      rating: fb.rating != null ? fb.rating : 5,
      designation: fb.designation || 'Verified Buyer',
    })
    setIsModalOpen(true)
  }

  // Handle avatar file upload with compression / base64
  const handleAvatarFile = (file) => {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      showToast('Please select an image file', 'error')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast('Image must be under 5MB', 'error')
      return
    }

    const reader = new FileReader()
    reader.onload = (e) => {
      const img = new Image()
      img.onload = () => {
        const canvas = document.createElement('canvas')
        const maxDim = 300 // Max 300x300 for avatar
        let width = img.width
        let height = img.height

        if (width > height) {
          if (width > maxDim) {
            height = Math.round((height * maxDim) / width)
            width = maxDim
          }
        } else {
          if (height > maxDim) {
            width = Math.round((width * maxDim) / height)
            height = maxDim
          }
        }

        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0, width, height)
        const compressed = canvas.toDataURL('image/jpeg', 0.85)
        setFormData((prev) => ({ ...prev, avatar: compressed }))
      }
      img.src = e.target.result
    }
    reader.readAsDataURL(file)
  }

  // Save (Create or Update)
  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!formData.name.trim()) {
      showToast('Customer name is required', 'error')
      return
    }
    if (!formData.note.trim()) {
      showToast('Feedback note is required', 'error')
      return
    }

    setSubmitting(true)
    try {
      if (editingFeedback) {
        const id = editingFeedback._id || editingFeedback.id
        const res = await feedbackService.updateFeedback(id, formData)
        const updated = res?.data?.data?.feedback || res?.data?.feedback
        setFeedbacks((prev) =>
          prev.map((item) => ((item._id || item.id) === id ? updated : item))
        )
        showToast('Feedback updated successfully!', 'success')
      } else {
        const res = await feedbackService.createFeedback(formData)
        const created = res?.data?.data?.feedback || res?.data?.feedback
        setFeedbacks((prev) => [created, ...prev])
        showToast('Feedback added successfully!', 'success')
      }
      setIsModalOpen(false)
    } catch (err) {
      showToast(err.message || 'Operation failed', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  // Confirm and Delete feedback via Modal
  const handleConfirmDelete = async () => {
    if (!feedbackToDelete) return
    const id = feedbackToDelete._id || feedbackToDelete.id
    setIsDeleting(true)
    try {
      await feedbackService.deleteFeedback(id)
      setFeedbacks((prev) => prev.filter((item) => (item._id || item.id) !== id))
      showToast('Feedback deleted successfully!', 'success')
      setFeedbackToDelete(null)
    } catch (err) {
      showToast(err.message || 'Failed to delete feedback', 'error')
    } finally {
      setIsDeleting(false)
    }
  }

  // Filtered feedbacks by search
  const filteredFeedbacks = useMemo(() => {
    return feedbacks.filter((fb) => {
      const matchSearch =
        (fb.name && fb.name.toLowerCase().includes(search.toLowerCase())) ||
        (fb.note && fb.note.toLowerCase().includes(search.toLowerCase())) ||
        (fb.designation && fb.designation.toLowerCase().includes(search.toLowerCase()))
      return matchSearch
    })
  }, [feedbacks, search])

  const totalCount = feedbacks.length
  const fiveStarCount = feedbacks.filter((f) => Number(f.rating) === 5).length
  const avgRating = totalCount > 0
    ? (feedbacks.reduce((sum, f) => sum + (Number(f.rating) || 5), 0) / totalCount).toFixed(1)
    : '5.0'

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-[1400px] mx-auto space-y-6">
      {/* Header & Action Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight flex items-center gap-2">
            <MessageSquare size={24} className="text-purple-600" />
            Customer Feedbacks & Reviews
          </h2>
          <p className="text-gray-500 text-xs sm:text-sm mt-0.5">
            Manage customer testimonials displayed in the sliding gallery on the website.
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold text-sm shadow-md hover:shadow-lg transition-all cursor-pointer active:scale-95"
        >
          <Plus size={18} />
          Add New Feedback
        </button>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-100 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Total Feedbacks</p>
            <p className="text-2xl font-black text-gray-900 mt-1">{totalCount}</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
            <MessageSquare size={22} />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-100 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">5-Star Reviews</p>
            <p className="text-2xl font-black text-amber-500 mt-1">{fiveStarCount}</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-500 flex items-center justify-center font-bold">
            <Star size={22} className="fill-amber-500" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-100 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Average Rating</p>
            <p className="text-2xl font-black text-purple-600 mt-1">{avgRating} / 5.0</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-pink-50 text-pink-600 flex items-center justify-center font-bold">
            <CheckCircle size={22} />
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-xs flex items-center justify-between gap-3">
        <div className="relative w-full sm:w-96">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name, note, city..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-purple-500 focus:bg-white transition-all"
          />
        </div>

        <button
          onClick={fetchFeedbacks}
          title="Refresh Feedbacks"
          className="p-2 border border-gray-200 text-gray-600 hover:text-purple-600 hover:border-purple-200 rounded-xl bg-gray-50 hover:bg-white transition-all cursor-pointer flex-shrink-0"
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      {/* Feedbacks Grid List */}
      {loading ? (
        <div className="bg-white rounded-2xl p-12 text-center text-gray-400 border border-gray-100">
          <RefreshCw size={28} className="animate-spin mx-auto text-purple-600 mb-3" />
          <p className="text-sm font-semibold">Loading feedbacks...</p>
        </div>
      ) : filteredFeedbacks.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-gray-100">
          <MessageSquare size={40} className="mx-auto text-gray-300 mb-3" />
          <p className="text-base font-bold text-gray-700">No feedbacks found</p>
          <p className="text-xs text-gray-400 mt-1 max-w-sm mx-auto">
            {search ? 'Try adjusting your search criteria.' : 'Click "Add New Feedback" to add customer review.'}
          </p>
          {!search && (
            <button
              onClick={handleOpenCreate}
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-600 text-white font-bold text-xs hover:bg-purple-700 transition"
            >
              <Plus size={14} /> Add Feedback
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredFeedbacks.map((fb) => {
            const id = fb._id || fb.id
            const stars = Number(fb.rating) || 5
            return (
              <div
                key={id}
                className="bg-white rounded-2xl p-5 border border-gray-100 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between"
              >
                <div>
                  {/* Top row: Profile */}
                  <div className="flex items-center gap-3 mb-3">
                    {fb.avatar ? (
                      <img
                        src={fb.avatar}
                        alt={fb.name}
                        className="w-12 h-12 rounded-full object-cover ring-2 ring-pink-300 flex-shrink-0 shadow-xs"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none'
                        }}
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-purple-600 to-pink-500 text-white font-bold flex items-center justify-center ring-2 ring-pink-200 flex-shrink-0 shadow-xs">
                        {fb.name?.charAt(0)?.toUpperCase() || 'Z'}
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <h4 className="font-bold text-gray-900 text-sm truncate">{fb.name}</h4>
                      <p className="text-[11px] text-gray-400 truncate">{fb.designation || 'Verified Buyer'}</p>
                    </div>
                  </div>

                  {/* Rating Stars */}
                  <div className="flex items-center gap-1 mb-2.5">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        size={13}
                        className={
                          i < stars ? 'fill-amber-400 text-amber-400' : 'fill-gray-200 text-gray-200'
                        }
                      />
                    ))}
                    <span className="text-[11px] font-bold text-gray-400 ml-1">({stars}/5)</span>
                  </div>

                  {/* Feedback Note Text */}
                  <p className="text-gray-600 text-xs sm:text-sm leading-relaxed line-clamp-3 mb-4 italic">
                    &ldquo;{fb.note}&rdquo;
                  </p>
                </div>

                {/* Bottom Row: Actions */}
                <div className="flex items-center justify-between pt-3 border-t border-gray-100 text-xs">
                  <span className="text-[11px] text-gray-400">
                    {fb.createdAt ? new Date(fb.createdAt).toLocaleDateString('en-IN') : 'Default'}
                  </span>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleOpenEdit(fb)}
                      className="p-1.5 text-gray-500 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors cursor-pointer"
                      title="Edit Feedback"
                    >
                      <Edit2 size={15} />
                    </button>

                    <button
                      onClick={() => setFeedbackToDelete(fb)}
                      className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                      title="Delete Feedback"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden border border-gray-100 animate-in fade-in zoom-in duration-200">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-purple-50 to-pink-50">
              <h3 className="font-black text-gray-900 text-base sm:text-lg flex items-center gap-2">
                <MessageSquare size={20} className="text-purple-600" />
                {editingFeedback ? 'Edit Customer Feedback' : 'Add New Customer Feedback'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 p-1 rounded-lg hover:bg-white/80 transition"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              {/* DP / Avatar Upload & Preview */}
              <div>
                <label className="text-xs font-bold text-gray-700 uppercase tracking-wider block mb-2">
                  Customer DP / Avatar
                </label>
                <div className="flex items-center gap-4">
                  {/* Live Avatar Preview */}
                  <div className="relative flex-shrink-0">
                    {formData.avatar ? (
                      <img
                        src={formData.avatar}
                        alt="Preview"
                        className="w-16 h-16 rounded-full object-cover ring-2 ring-purple-400 shadow-sm"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-purple-500 to-pink-500 text-white font-bold text-xl flex items-center justify-center ring-2 ring-purple-200 shadow-sm">
                        {formData.name ? formData.name.charAt(0).toUpperCase() : 'Z'}
                      </div>
                    )}
                    {formData.avatar && (
                      <button
                        type="button"
                        onClick={() => setFormData((prev) => ({ ...prev, avatar: '' }))}
                        className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center shadow hover:bg-red-600 transition"
                        title="Remove photo"
                      >
                        <X size={11} />
                      </button>
                    )}
                  </div>

                  {/* Upload Options */}
                  <div className="flex-1 space-y-2">
                    <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-purple-200 bg-purple-50 text-purple-700 text-xs font-bold hover:bg-purple-100 transition cursor-pointer">
                      <UploadCloud size={14} />
                      Upload Photo
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleAvatarFile(e.target.files?.[0])}
                      />
                    </label>
                    <input
                      type="url"
                      placeholder="Or paste image URL..."
                      value={formData.avatar}
                      onChange={(e) => setFormData((prev) => ({ ...prev, avatar: e.target.value }))}
                      className="w-full text-xs px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-purple-500"
                    />
                  </div>
                </div>
              </div>

              {/* Name & Designation */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-gray-700 uppercase tracking-wider block mb-1">
                    Customer Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Priya Sharma"
                    value={formData.name}
                    onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                    className="w-full text-sm px-3.5 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-purple-500 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-700 uppercase tracking-wider block mb-1">
                    Designation / Location
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Verified Buyer • Delhi"
                    value={formData.designation}
                    onChange={(e) => setFormData((prev) => ({ ...prev, designation: e.target.value }))}
                    className="w-full text-sm px-3.5 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-purple-500 focus:bg-white"
                  />
                </div>
              </div>

              {/* Star Rating */}
              <div>
                <label className="text-xs font-bold text-gray-700 uppercase tracking-wider block mb-1.5">
                  Star Rating ({formData.rating} Stars)
                </label>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setFormData((prev) => ({ ...prev, rating: s }))}
                      className="p-1 hover:scale-110 transition cursor-pointer"
                    >
                      <Star
                        size={24}
                        className={
                          s <= formData.rating
                            ? 'fill-amber-400 text-amber-400'
                            : 'fill-gray-200 text-gray-200 hover:fill-amber-200'
                        }
                      />
                    </button>
                  ))}
                </div>
              </div>

              {/* Customer Note / Feedback */}
              <div>
                <label className="text-xs font-bold text-gray-700 uppercase tracking-wider block mb-1">
                  Customer Feedback / Note <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={4}
                  required
                  placeholder="Enter the customer review or experience note..."
                  value={formData.note}
                  onChange={(e) => setFormData((prev) => ({ ...prev, note: e.target.value }))}
                  className="w-full text-sm p-3.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-purple-500 focus:bg-white resize-none"
                />
              </div>

              {/* Buttons */}
              <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-gray-200 text-gray-600 text-xs font-bold hover:bg-gray-50 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 px-6 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold text-xs shadow-md transition disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? 'Saving...' : editingFeedback ? 'Update Feedback' : 'Add Feedback'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {feedbackToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden border border-gray-100 animate-in zoom-in-95 duration-200">
            <div className="p-6 text-center space-y-4">
              {/* Alert Icon */}
              <div className="w-14 h-14 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto border border-red-100">
                <AlertTriangle size={28} />
              </div>

              <div>
                <h3 className="text-lg font-black text-gray-900">Delete Customer Feedback?</h3>
                <p className="text-xs sm:text-sm text-gray-500 mt-1.5">
                  Are you sure you want to permanently delete the feedback from{' '}
                  <span className="font-bold text-gray-900">&ldquo;{feedbackToDelete.name}&rdquo;</span>? This will immediately remove it from the website.
                </p>
              </div>

              {/* Preview of note */}
              <div className="p-3.5 bg-gray-50 border border-gray-100 rounded-xl text-left">
                <p className="text-xs text-gray-600 italic line-clamp-3">
                  &ldquo;{feedbackToDelete.note}&rdquo;
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setFeedbackToDelete(null)}
                  disabled={isDeleting}
                  className="flex-1 py-2.5 px-4 rounded-xl border border-gray-200 text-gray-700 text-xs font-bold hover:bg-gray-50 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  disabled={isDeleting}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-md hover:shadow-lg transition disabled:opacity-50 cursor-pointer"
                >
                  {isDeleting ? 'Deleting...' : 'Yes, Delete'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
