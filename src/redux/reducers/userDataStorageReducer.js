import * as type from '../actions/UserDataStorageActions/type'

const stateObject = {
   userProfile:{},
   userSettings:[
    {type:"Heart Rate",selected:true,color:"#8DC9AA",defaultColor:"#43464B"},
    {type:"HRV",selected:true,color:"#E3A69F",defaultColor:"#43464B"},
    {type:"Movement",selected:true,color:"#9C92B0",defaultColor:"#43464B"},
    {type:"Blood Pressure",selected:false,color:"#00A1E0",defaultColor:"#43464B"},
    {type:"Respiration",selected:false,color:"#00A1E0",defaultColor:"#43464B"},
    {type:"Pulse Wave Velocity",selected:false,color:"#00A1E0",defaultColor:"#43464B"},
    {type:"Activity",selected:false,color:"#00A1E0",defaultColor:"#43464B"},
    {type:"Oxygen",selected:true,color:"#00A1E0",defaultColor:"#43464B"}
]
}

export  const userDataReducer = (state = stateObject,action)=>{
    switch(action.type){
        case type.INIT_USER_INFO_STORAGE:
            let initState = null;

            const settings = action.userProfile.user_settings;
            if(settings === undefined || settings === null){
                initState = {
                    userProfile : action.userProfile,
                    userSettings: stateObject.userSettings
                }
            }else{
                delete action.userProfile.user_settings;

                initState = {
                    userProfile : action.userProfile,
                    userSettings: settings
                }
            }
           

            //Save the session token locally using async storage first
            state = initState;
            break;
        case type.USER_INFO_STORAGE:
            const currentState = {
                userProfile: action.userProfile,
                userSettings:state.userSettings
            }
            //Save the session token locally using async storage first
            state = currentState;
            break;
        case type.UPDATE_USER_SETTINGS:
            const newState = {
                userProfile: state.userProfile,
                userSettings:action.newUserSettings
            }
            //Save the session token locally using async storage first
            state = newState;
            break;
        default:
            return state;
    }

    return state;
}