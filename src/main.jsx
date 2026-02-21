import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { Route, RouterProvider, createBrowserRouter, createRoutesFromElements, Navigate } from 'react-router-dom'
import Layout from './Layout.jsx'
import Home from './components/Home/Home.jsx'
import About from './components/About/About.jsx'
import Signin from './components/Signin/Signin.jsx'
import Login from './components/Login/Login.jsx'
import User from './components/User/User.jsx'
import UserProfile from './components/User/UserProfile.jsx'
import MyContent from './components/User/MyContent.jsx'
import Messages from './components/Messages/Messages.jsx'
import AllContent from './components/content/AllContent.jsx'
import CreateContent from './components/content/CreateContent.jsx'
import Jokes from './components/content/Jokes.jsx'
import Story from './components/content/story.jsx'
import Poem from './components/content/poem.jsx'
import PickupLine from './components/content/pickupline.jsx'
import Drawing from './components/content/Drawing.jsx'

const router = createBrowserRouter(
  createRoutesFromElements(
    <Route path='/' element={<Layout />}>
      <Route path='' element={<Home />} />
      <Route path='about' element={<About />} />
      {/* Auth routes - support both /Signin and /signin */}
      <Route path='Signin' element={<Signin />} />
      <Route path='signin' element={<Signin />} />
      <Route path='Login' element={<Login />} />
      <Route path='login' element={<Login />} />
      {/* User routes */}
      <Route path='user' element={<User />} />
      <Route path='user/:username' element={<UserProfile />} />
      <Route path='profile' element={<Navigate to="/user" />} />
      <Route path='my-content' element={<MyContent />} />
      <Route path='messages' element={<Messages />} />
      {/* Content routes */}
      <Route path='all' element={<AllContent />} />
      <Route path='create' element={<CreateContent />} />
      <Route path='edit/:id' element={<CreateContent />} />
      <Route path='jokes' element={<Jokes />} />
      <Route path='story' element={<Story />} />
      <Route path='poem' element={<Poem />} />
      <Route path='pickupline' element={<PickupLine />} />
      <Route path='drawing' element={<Drawing />} />
      <Route path='content' element={<Navigate to="/all" />} />
    </Route>
  )
)

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App>
      <RouterProvider router={router} />
    </App>
  </React.StrictMode>,
)