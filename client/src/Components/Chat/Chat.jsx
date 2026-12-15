import React, { useState, useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import queryString from "query-string";
import { io } from "socket.io-client";

import InfoBar from '../InfoBar/InfoBar.jsx';
import Messages from '../Messages/Messages.jsx';
import Input from '../Input/Input.jsx';
import TextContainer from '../TextContainer/TextContainer.jsx';


import './Chat.css';

const ENDPOINT = 'https://mfsiat-rchat.herokuapp.com/';



// location comes from react router
const Chat = () => {
  const location = useLocation();
  const socketRef = useRef(null);
  const [name, setName] = useState('');
  const [room, setRoom] = useState('');
  const [users, setUsers] = useState('');
  const [message, setMessage] = useState(''); // for every single message
  const [messages, setMessages] = useState([]); // for all messages 

  // it will run when the component renders
  // first retrive the data while joining
  // we are passing in our location search data
  useEffect(() => {
    const { name, room } = queryString.parse(location.search);
    const socket = io(ENDPOINT);
    socketRef.current = socket;

    setRoom(room);
    setName(name);

    // emitting join again on "connect" also re-joins the room after a reconnect
    const joinRoom = () => {
      socket.emit('join', { name, room }, (error) => {
        if (error) console.error(error);
      });
    };

    const onMessage = (incoming) => {
      setMessages((previous) => [...previous, incoming]);
    };

    const onRoomData = ({ users }) => {
      setUsers(users);
    };

    socket.on('connect', joinRoom);
    socket.on('message', onMessage);
    socket.on('roomData', onRoomData);

    // the manager may already be connected when the effect runs
    if (socket.connected) joinRoom();

    return () => {
      socket.off('connect', joinRoom);
      socket.off('message', onMessage);
      socket.off('roomData', onRoomData);
      socket.disconnect();
      socketRef.current = null;
    }
    
  }, [location.search]);

  // function for sending messages 
  // firing up this function calls for the emit listener 'sendMessage' 
  const sendMessage = (event) => {
    event.preventDefault(); // preventing full browser refresh 

    if(message) {
      socketRef.current.emit('sendMessage', message, () => setMessage(''));
    }
  }

  console.log(message, messages);

  return (
    <div className="outerContainer">
      <div className="container">
        <InfoBar room={room}/>
        <Messages messages={messages} name={name}/>
        <Input message={message} setMessage={setMessage} sendMessage={sendMessage} />
      </div>
      <TextContainer users ={users} />
    </div>
  );
};

export default Chat;
