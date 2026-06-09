import axios from "axios";

const api=axios.create({
    baseURL:import.meta.env.VITE_BASE_URL,
    Headers:{
        'content-type':'application/json'
    },
    withCredentials:true
})


api.interceptors.request.use((config)=>{
    const token =localStorage.getItem('token')
    try {
         if(token){
        config.headers.Authorization=`Bearer ${token}`
    }
    return config 
    } catch (error) {
        return error;
    }π
})





export default api