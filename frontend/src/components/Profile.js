// Profile.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { FaPhone, FaMapMarkerAlt, FaBriefcase } from 'react-icons/fa';
import { MdEmail, MdVerifiedUser, MdEdit, MdHome, MdCameraAlt } from 'react-icons/md';

const Profile = () => {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState({ text: '', type: '' });
  const [isEditing, setIsEditing] = useState(false);
  const username = localStorage.getItem('username');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/profile', {
          params: { username },
        });

        if (response.data.success) {
          setProfile(
            response.data.profile || {
              full_name: '',
              email: '',
              phone: '',
              department: '',
              address: '',
              bio: '',
              profile_image: ''
            }
          );
          setIsEditing(!response.data.profile);
        }
      } catch (error) {
        setMessage({ text: 'Erreur de chargement', type: 'error' });
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, [username]);

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("profile_image", file);
    formData.append("username", username);

    try {
      const response = await axios.post('http://localhost:5000/api/profile/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (response.data.success) {
        setProfile(prev => ({ ...prev, profile_image: response.data.image }));
        setMessage({ text: "Photo mise à jour", type: "success" });
      }
    } catch (error) {
      setMessage({ text: "Erreur lors du téléchargement de l'image", type: "error" });
    }
  };

  const handleChange = (e) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post('http://localhost:5000/api/profile', {
        username,
        ...profile
      });

      if (response.data.success) {
        setMessage({ text: "Profil enregistré", type: "success" });
        setIsEditing(false);
      }
    } catch (error) {
      setMessage({ text: "Erreur d'enregistrement", type: "error" });
    }
  };

  const getMessageClass = () => {
    switch (message.type) {
      case 'success': return 'bg-green-100 text-green-800';
      case 'error': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (isLoading) return <div className="text-center p-10">Chargement...</div>;

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-10 flex items-center justify-center">
      <div className="w-full max-w-2xl bg-[#100c2a] rounded-2xl shadow-xl text-white p-6 space-y-6 relative">
        <button onClick={() => navigate('/home')} className="absolute top-4 right-4 text-white/70 hover:text-white">
          <MdHome size={28} />
        </button>

        {message.text && <div className={`p-3 rounded ${getMessageClass()}`}>{message.text}</div>}

        <div className="flex items-center space-x-4">
          <div className="relative w-24 h-24 rounded-full overflow-hidden bg-white/20 flex items-center justify-center text-3xl font-bold">
            {profile.profile_image ? (
              <img
                src={`http://localhost:5000/uploads/${profile.profile_image}`}
                alt="Profil"
                className="w-full h-full object-cover"
              />
            ) : (
              profile.full_name?.charAt(0) || 'U'
            )}
            <label className="absolute bottom-0 right-0 bg-black/60 p-1 rounded-full cursor-pointer">
              <MdCameraAlt />
              <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
            </label>
          </div>

          <div className="flex-1">
            <h2 className="text-2xl font-semibold">{profile.full_name}</h2>
            <p className="text-sm text-white/80">{profile.email}</p>
          </div>
          <button onClick={() => setIsEditing(!isEditing)} className="text-white/80 hover:text-white">
            <MdEdit size={24} />
          </button>
        </div>

        {isEditing ? (
          <form onSubmit={handleSubmit} className="space-y-5">
            <Input label="Nom complet" name="full_name" value={profile.full_name} onChange={handleChange} />
            <Input label="Email" name="email" value={profile.email} onChange={handleChange} />
            <Input label="Téléphone" name="phone" value={profile.phone} onChange={handleChange} />
            <Input label="Département" name="department" value={profile.department} onChange={handleChange} />
            <Textarea label="Adresse" name="address" value={profile.address} onChange={handleChange} />
            <Textarea label="Bio" name="bio" value={profile.bio} onChange={handleChange} />
            <div className="flex justify-end space-x-4">
              <button type="button" onClick={() => setIsEditing(false)} className="bg-gray-700 px-4 py-2 rounded">Annuler</button>
              <button type="submit" className="bg-blue-600 px-4 py-2 rounded">Enregistrer</button>
            </div>
          </form>
        ) : (
          <div className="space-y-4">
            <Info icon={<FaPhone />} label="Téléphone" value={profile.phone} />
            <Info icon={<FaBriefcase />} label="Département" value={profile.department} />
            <Info icon={<FaMapMarkerAlt />} label="Adresse" value={profile.address} />
            <Info icon={<MdEmail />} label="Bio" value={profile.bio} />
          </div>
        )}
      </div>
    </div>
  );
};

const Info = ({ icon, label, value }) => (
  <div className="bg-white/10 rounded-lg p-4 flex items-center space-x-4">
    <div className="text-xl text-white">{icon}</div>
    <div>
      <div className="text-sm text-white/80">{label}</div>
      <div className="font-semibold text-white">{value || 'Non spécifié'}</div>
    </div>
  </div>
);

const Input = ({ label, name, value, onChange }) => (
  <div>
    <label className="block text-sm text-white/70 mb-1">{label}</label>
    <input name={name} value={value} onChange={onChange} className="w-full p-2 rounded bg-white/10 border border-white/20 text-white" />
  </div>
);

const Textarea = ({ label, name, value, onChange }) => (
  <div>
    <label className="block text-sm text-white/70 mb-1">{label}</label>
    <textarea name={name} value={value} onChange={onChange} className="w-full p-2 rounded bg-white/10 border border-white/20 text-white" rows={2} />
  </div>
);

export default Profile;
