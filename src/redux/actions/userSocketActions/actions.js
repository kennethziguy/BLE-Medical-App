import * as actions from './types';
import {store} from '../../index';

export const setUserSocket = (newSocket)=>{

    store.dispatch({
        type: actions.SET_USER_SOCKET,
        newSocket : newSocket
        
    })
}







