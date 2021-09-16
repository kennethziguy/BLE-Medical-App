
import {BASE_URL} from '../../apis/BaseUrls'
export class MainUserManagement{

    #signedInUserProfile = {};
    #secondaryUserProfile = {} // this stores the profile information
    
    constructor(user_profile = {},secondary_user = {}){
        this.#signedInUserProfile= user_profile;
        this.#secondaryUserProfile = secondary_user;
        console.log("AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",user_profile)
    }


     getUserType(){
        if(this.#signedInUserProfile.user_type === "provider")
            return "Provider"
        else if(this.#signedInUserProfile.user_type === "patient")
            return "Patient"
        else
            return "undefined"
    }
    getSignedUser_firstName(){
        try{
            const firstname =  this.#signedInUserProfile.first_name;
            if(firstname)
                return firstname;
            else
                return "";
        }catch(err){
            return "";
        }
    }
    getSignedUser_last_name (){
        try{
            const lastName =  this.#signedInUserProfile.last_name;
            if(lastName)
                return lastName;
            else
                return "";

        }catch(err){
            return "";
        }
       
    }
    getSignedUser_zip_code (){
        try{
            const zipCode =  this.#signedInUserProfile.zip_code;
            
            if(zipCode)
                return zipCode;
            else
                return "";

        }catch(err){
            return "";
        }
       
    }
    getSignedUser_gender (){
        try{
            const gender =  this.#signedInUserProfile.gender;

            if(gender >= 0)
                return gender;
            else
                return -1;

        }catch(err){
            return -1;
        }
       
    }
    getSignedUser_country(){
        try{
            const country =  this.#signedInUserProfile.country;
            if(country)
                return country;
            else
                return "";

        }catch(err){
            return "";
        }
    }
    getSignedUser_age (){
        try{
            const age =  this.#signedInUserProfile.age;
            if(age)
                return age;
            else
                return "";

        }catch(err){
            return "";
        }
       
    }
    getSignedUser_weight (){
        try{
            const weight =  this.#signedInUserProfile.weight;

            if(weight)
                return weight;
            else   
                return "";
        }catch(err){
            return "";
        }
       
    }
    getSignedUser_height_in_feet(){
        try{
            const heightinFeet =  this.#signedInUserProfile.height_in_feet;
            if(heightinFeet)
                return heightinFeet;
            else   
                return "";

        }catch(err){
            return "";
        }
       
    }
    getSignedUser_height_in_inches (){
        try{
            const heightinInches =  this.#signedInUserProfile.height_in_inches;
            if(heightinInches)
                return heightinInches;
            else
                return ""
        }catch(err){
            return "";
        }
       
    }


    //Emergency informations
     getEmgergencyName(){
        try{
            const name =  this.#signedInUserProfile.emergencyInformation.name;
            if(name)
                return name;
            else
                return ""
        }catch(err){
            return "";
        }

    }

    getEmergencyEmail(){
        try{
            const email =  this.#signedInUserProfile.emergencyInformation.email;
            if(email)
                return email;
            else
                return ""
        }catch(err){
            return "";
        }
    }

    getEmergencyPhoneNumber(){
        try{
            const phone =  this.#signedInUserProfile.emergencyInformation.phone;
            if(phone)
                return phone;
            else
                return ""
        }catch(err){
            return "";
        }
    }

    getEmergencyRole(){
        try{
            const role =  this.#signedInUserProfile.emergencyInformation.role;
            if(role)
                return role;
            else
                return ""
        }catch(err){
            return "";
        }
    }
}