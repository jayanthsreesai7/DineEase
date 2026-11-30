import { useState } from 'react';
import { FiUpload } from 'react-icons/fi';
import api, { resolveImageUrl } from '../services/api';
import { useToast } from '../context/ToastContext';

const ImageUploadInput = ({ label = 'Image URL or Upload', value, onChange }) => {
  const [uploading, setUploading] = useState(false);
  const { showToast } = useToast();

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);

    setUploading(true);
    try {
      const { data } = await api.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      onChange(data.data.url);
      showToast(`Image uploaded (${data.data.provider})`);
    } catch (error) {
      showToast(
        error.response?.data?.message || 'Image upload failed',
        'error'
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="form-group">
      <label>{label}</label>
      <div className="image-upload-row">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://... or upload an image"
        />
        <label className="btn btn-outline btn-sm upload-btn">
          <FiUpload /> {uploading ? 'Uploading...' : 'Upload'}
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            hidden
            disabled={uploading}
          />
        </label>
      </div>
      {value && (
        <div className="image-preview-box">
          <img src={resolveImageUrl(value)} alt="Preview" />
        </div>
      )}
    </div>
  );
};

export default ImageUploadInput;
