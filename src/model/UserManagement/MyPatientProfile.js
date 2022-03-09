import { store } from "../../redux";
import { AreaOfService } from "../Utils/AreaOfService";

export class MyPatient{
    #ass_id
    #profile_picture
    #patientProfile

    constructor(){
      try{
        const {profile_picture,patientProfile,ass_id} = store.getState().myPatientReducer.myPatientProfile;
        this.#ass_id = ass_id;
        this.#profile_picture = profile_picture;
        this.#patientProfile = patientProfile;
      }catch(err){
        this.#ass_id = null;
        this.#profile_picture = null;
        this.#patientProfile = null
      }
    }

    getFirstName(){
        if(this.#patientProfile === null)return null

        return this.#patientProfile.first_name
    }

    getLastName(){
        if(this.#patientProfile === null)return null

        return this.#patientProfile.last_name
    }

    getCountryCode(){
        if(this.#patientProfile === null)return null

        return this.#patientProfile.country
    }

    getCountryName(){
        if(this.#patientProfile === null)return null

        return AreaOfService[`${this.#patientProfile.country}`] 
    }

    getZipcode(){
        if(this.#patientProfile === null)return null

        return this.#patientProfile.zip_code
    }

    getProfilePicture(){
        if(this.#patientProfile === null)return null

        return this.#profile_picture
    }

    getAssID(){
        if(this.#patientProfile === null)return null

        return this.#ass_id
    }
}