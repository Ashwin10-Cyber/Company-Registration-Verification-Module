import React, {useState} from 'react';
import { useForm } from 'react-hook-form';
import api from '../utils/api';

export default function MultiStepForm() {
  const { register, handleSubmit } = useForm();
  const [logoPreview, setLogoPreview] = useState(null);

  const onSubmit = async (data) => {
    try{
      // create company profile
      await api.post('/company/register', data);
      alert('Company saved');
    }catch(e){ console.error(e); alert('Error'); }
  };

  const uploadLogo = async (e) => {
    const file = e.target.files[0];
    if(!file) return;
    const fd = new FormData();
    fd.append('logo', file);
    const res = await api.post('/company/upload-logo', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
    setLogoPreview(res.data.url);
    alert('Logo uploaded');
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <input {...register('company_name')} placeholder='Company name' />
      <input {...register('address')} placeholder='Address' />
      <input type='file' onChange={uploadLogo} />
      {logoPreview && <img src={logoPreview} alt='logo' style={{width:100}}/>}
      <button type='submit'>Submit</button>
    </form>
  );
}
