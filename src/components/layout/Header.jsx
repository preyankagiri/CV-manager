import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { IoSearchSharp } from "react-icons/io5";
import { CgProfile } from "react-icons/cg";
import { fetchCvsAsync } from '../../features/cv/cvSlice'

function Header() {
    const dispatch = useDispatch();
    const { name } = useSelector(state => state.user);
    const [localSearch, setLocalSearch] = useState("");

    const handleSearch = () => {
        dispatch(fetchCvsAsync({ search: localSearch }));
    };

    return (
        <header className='bg-white fixed top-0 left-0 w-full shadow-lg z-50 flex justify-between items-center px-6 h-16'>
            <h1 className="text-2xl font-bold pl-5">
                <strong className='text-gray-600'>Cell </strong>
                <strong className='text-cyan-500'>App</strong>
            </h1>

            <div className='flex items-center bg-gray-200 rounded-lg w-80'>
                <input
                    type='text'
                    value={localSearch}
                    onChange={e => setLocalSearch(e.target.value)}
                    placeholder='Search by name/email'
                    className='outline-none px-2 py-1 w-64 rounded-lg placeholder-gray-700'
                />
                <IoSearchSharp
                    size={20}
                    className='text-cyan-700 ml-7 cursor-pointer'
                    onClick={handleSearch}
                />
            </div>

            <div className='flex gap-2 mr-5'>
                <CgProfile size={30} className='text-gray-500' />
                <p className='text-cyan-500 text-lg font-semibold'>{name}</p>
            </div>
        </header>
    );
}

export default Header;
