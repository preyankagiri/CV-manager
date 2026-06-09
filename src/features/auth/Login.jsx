import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Login() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const navigate = useNavigate();

    const handleLogin = (e) => {
        e.preventDefault();
        // Demo mode - bypass auth
        localStorage.setItem('token', 'demo-token');
        navigate('/dashboard');
    };

    return (
        <div className='min-h-screen flex items-center justify-center bg-gray-100'>
            <div className='w-full max-w-sm bg-white p-8 rounded-xl shadow-lg'>

                <div className='text-center mb-6'>
                    <h1 className='text-3xl font-bold text-gray-800'>Welcome Back</h1>
                    <p className='text-gray-500 text-sm mt-1'>Sign in to your dashboard</p>
                </div>

                <form onSubmit={handleLogin} className='space-y-4'>
                    <div>
                        <label className='block text-sm font-medium text-gray-700 mb-1'>
                            Username
                        </label>
                        <input
                            type='text'
                            placeholder='Enter username'
                            className='border border-gray-300 p-2.5 w-full rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400'
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                        />
                    </div>

                    <div>
                        <label className='block text-sm font-medium text-gray-700 mb-1'>
                            Password
                        </label>
                        <input
                            type='password'
                            placeholder='Enter password'
                            className='border border-gray-300 p-2.5 w-full rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400'
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>

                    <button
                        type='submit'
                        className='bg-blue-500 hover:bg-blue-600 text-white font-semibold p-2.5 w-full rounded-lg transition-colors duration-200'
                    >
                        Login
                    </button>
                </form>

                <p className='text-xs text-center text-gray-400 mt-4'>
                    Demo mode — any credentials work
                </p>
            </div>
        </div>
    );
}