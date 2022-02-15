import { ECGMedicalDataStreamerClass } from ".";

export var SocketHelperSingleton = (()=>{
    let server = null; 
    return {
        setServerSingletion:(socket)=>{
          server =  socket;
          
        },
        getServerSocketSingleton:()=>{
            return server
        }
    }
})() 