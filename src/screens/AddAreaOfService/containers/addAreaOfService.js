import { add_area_of_service } from "../../../apis/centreProvider/CentreProvider";
import { update_user_profile } from "../../../apis/userprofile/Profile";
import { AreaOfService } from "../../../model/Utils/AreaOfService";
import { store } from "../../../redux";
import { store_user_information } from "../../../redux/actions/UserDataStorageActions/actions";

export const ProviderAreaOfService = (function (){
    //Variables
    const startingAreaOfService = [];
    let currentAreaOfServices = store.getState().userDataStorageObject.userProfile.areaOfServices;

    const areaOfServicesKeysConstant = Object.keys(AreaOfService)
    const areaOfServiceValues = Object.values(AreaOfService);

    //Events
    store.subscribe(()=>{
        const currentUserProfile = store.getState().userDataStorageObject.userProfile.areaOfServices;
        currentAreaOfServices = currentUserProfile

    })

    //Metods
    function hasAreaOfServices(){
        if(currentAreaOfServices === undefined || currentAreaOfServices.length === 0){
            return false
        }else if(currentAreaOfServices !== undefined && currentAreaOfServices.length > 0)
            return true;
    }

    function getKeyByValue(object,value){
        return Object.keys(object).find(key=>object[key] === value)
    }

    function saveAreaOfServices(service){
        const profile = store.getState().userDataStorageObject.userProfile
        profile["areaOfServices"] = service;
        store_user_information(profile);
        return update_user_profile(profile,store.getState().authRespObject.token)
    }
    return{
        addAreaOfServiceByValue:(area)=>{
            const containAreaOfServices = hasAreaOfServices();
            const keyOfValue = getKeyByValue(AreaOfService,area)
            if(containAreaOfServices === false){
                currentAreaOfServices = [];
                currentAreaOfServices.unshift(keyOfValue);

            }else if(containAreaOfServices === true){
                if(Array.isArray(currentAreaOfServices) === true){
                    const foundIndex = currentAreaOfServices.findIndex((element)=>element === keyOfValue)
                    if(foundIndex === -1){
                        currentAreaOfServices.unshift(keyOfValue)
                    }else{
                        currentAreaOfServices.splice(foundIndex,1)
                    }
                }else{
                    throw new Error("Adding a new area of services failed!!!!!!!")
                }
            }
        },
        addAreaOfServiceByKey:(area)=>{
            const containAreaOfServices = hasAreaOfServices();
            if(containAreaOfServices === false){
                currentAreaOfServices = [];
                currentAreaOfServices.unshift(area);

            }else if(containAreaOfServices === true){
                if(Array.isArray(currentAreaOfServices) === true){
                    const foundIndex = currentAreaOfServices.findIndex((e)=> e === area)
                    if(foundIndex === -1){
                        currentAreaOfServices.unshift(area)
                    }else{
                        currentAreaOfServices.splice(foundIndex,1)
                    }
                }else{
                    throw new Error("Adding a new area of services failed!!!!!!!")
                }
            }
        },
        addAreaOfServiceForPostalCode:(area)=>{
            const containAreaOfServices = hasAreaOfServices();
            if(containAreaOfServices === false){
                currentAreaOfServices = [];
                currentAreaOfServices.unshift(area);

            }else if(containAreaOfServices === true){
                if(Array.isArray(currentAreaOfServices) === true){
                    const foundIndex = currentAreaOfServices.findIndex((e)=>e === area)
                    if(foundIndex === -1){
                        currentAreaOfServices.unshift(area)
                    }
                }else{
                    throw new Error("Adding a new area of services failed!!!!!!!")
                }
            }
            saveAreaOfServices(currentAreaOfServices)

        },
        providerHasAreaOfServices:()=>{

           return hasAreaOfServices()
        },
        getAreaOfServicesByKeys(){
            if(hasAreaOfServices() === true){
                return currentAreaOfServices;
            }else{
                return []
            }
        },
        getAreaOfServicesByValues(){
            if(hasAreaOfServices() === true){
                return  currentAreaOfServices.map((value,index)=>{
                    return AreaOfService[value]
                });

            }else{
                return []
            }
        },
        storeProviderAreaOfServices(){
            if(Array.isArray(currentAreaOfServices)){
                saveAreaOfServices(currentAreaOfServices)

            }else{
                throw new Error("No new area of services available!!!!!!!")
            }
            
           
        },
        getAreaOfServiceKeyByValue(value){
            const keyOfValue = getKeyByValue(AreaOfService,value)
            return keyOfValue;
        },
        removeAnAreaOfService(countryID){
            if(Array.isArray(currentAreaOfServices)){
                const foundIndex = currentAreaOfServices.findIndex((e)=> e === countryID)
                currentAreaOfServices.splice(foundIndex,1)
                saveAreaOfServices(currentAreaOfServices)

            }
          
        },
        addFirstAreaOfService(countryID,zipcode,token){
          if(countryID.length > 0 && zipcode.length >0 && token.length > 0){
            if(currentAreaOfServices === undefined || currentAreaOfServices === null || (Array.isArray(currentAreaOfServices) && currentAreaOfServices.length === 0)){
                return add_area_of_service(token,countryID,zipcode).then((result)=>{
                    if(result === true){
                        currentAreaOfServices = [];
                        currentAreaOfServices.push(countryID);
                        saveAreaOfServices(currentAreaOfServices);
                        console.log(`CountryID:${countryID} and Zipcode: ${zipcode} have been added`)
                    }
                }
                )
              }
          }
        }

    }
})()