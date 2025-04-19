import React from 'react'
import { Route, Routes } from 'react-router-dom'
import Register from './register/Register'
import Login from './login/login'

const RouterGuest = () => {
  return (
    <Routes>
      <Route path='/register' element={<Register />} />
      <Route path='/login' element={<Login />} />
      <Route path='/' element={<Login />} />
    </Routes>
  )
}

export default RouterGuest