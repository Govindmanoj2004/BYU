import React from 'react';
import { Routes, Route } from 'react-router-dom';
import User from './user/User';
import Studio from './studio/Studio';
import RouterGuest from './guest/RouterGuest';
import Admin from './admin/Admin';

const RouterMain = () => {
  return (
    <Routes>
      <Route path='/user/*' element={<User />} />
      <Route path='/studio/*' element={<Studio />} />
      <Route path='/*' element={<RouterGuest />} />
      <Route path='/admin/*' element={<Admin/>} />
    </Routes>
  );
};

export default RouterMain;
