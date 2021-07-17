import React,{useState,useEffect} from 'react'
import { View,Dimensions,KeyboardAvoidingView ,SafeAreaView} from 'react-native'
import {  Text, Input,Button,Avatar,ButtonGroup } from 'react-native-elements'
import { ScrollView,TouchableOpacity } from 'react-native-gesture-handler'
import { scale } from 'react-native-size-matters'
import { TextInput } from 'react-native-paper';
import {AreaOfService} from '../../model/Utils/AreaOfService'
import {
    Dropdown,
  } from 'sharingan-rn-modal-dropdown';
  import * as ImagePicker from 'expo-image-picker';
import * as AuthAPI from '../../apis/authentication/authentication'
import { USER_IS_PATIENT } from '../../redux/actions/UserDataStorageActions/type'
import { store_profile_picture, store_user_information } from '../../redux/actions/UserDataStorageActions/actions'
 import {useToast} from 'native-base'
import { Platform } from 'react-native'
export default function RegisterPatientProfile(props) {
    const [country,setCountry] = useState("US");
    const [dropdownData,setDropdownData] = useState(getDropdownData())
    const [zipCode,setZipCode] = useState('');
    const [profilePicture,setProfilePicture] = useState('');
    const [genderSelectedIndex,setGenderSelectedIndex] = useState(0);
    const [age,setAge] = useState('')
    const [weight,setWeight] = useState('');
    const [heightinFeet,setHeightinFeet] = useState('');
    const [heightinInches,setHeightinInches] = useState('');
    const [registrationError,setRegistionError] = useState(false)
    const [isLoading,setIsLoading] = useState(false)
    const toast = useToast()

    //Variables
    const zipcodeRegex = /^[a-z0-9][a-z0-9\- ]{0,10}[a-z0-9]$/i;
    const genderButtons = ['Male', 'Female', 'Other'];

    function getDropdownData(){
        const countries = Object.values(AreaOfService);
        const countryCodes = Object.keys(AreaOfService);
          const result = [];
        for(let i = 0; i < countries.length; i++){
          result.push({
          value:countryCodes[i],
          label:countries[i]
          })
        }
        // console.log("getDropdownData",result)
        return result
    }
    let openImagePickerAsync = async () => {
        
        let permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
        if (permissionResult.granted === false) {
          console.log("Permission to access camera roll is required!");
          alert('Reactivate photo library permission in your phone settings to upload a profile picture')
          return;
        }
    
        let pickerResult = await ImagePicker.launchImageLibraryAsync({base64:true,quality:0.4});
        if(pickerResult.base64 !== undefined)
            setProfilePicture(pickerResult.base64)
      }
    
      function displayAlertMessage(text1 = "",text2 = "",type = ""){
        toast.show({
          title: text1,
          description:text2,
          id:1,
          placement:"top",
          status:type,
          style:{
            width:"100%",
            alignSelf:"center"
          }
        })
      }
    return (
        <KeyboardAvoidingView style={{flex:1,backgroundColor:"black"}} behavior={Platform.OS === "android"?"height":"padding"} enabled={true} contentContainerStyle={{marginBottom:scale(10)}}>

        <View style={{flex:1,backgroundColor:"black"}}>

            <SafeAreaView style={{flex:1}}>


<ScrollView >
<Text h4 style={{color:"white",marginBottom:scale(5),marginTop:scale(50),alignSelf:"center"}}>Complete your profile information </Text>
   <Text style={{color:"white",fontSize:scale(12),alignSelf:"center",margin:scale(20),marginTop:scale(5),marginBottom:scale(0)}}>Your profile information makes it easy for providers to identify you</Text>
   <Avatar
                   rounded
                   source={profilePicture === undefined || profilePicture.length === 0 ?require("../../assets/icons/dummy_profile_pic.png"):{uri:"data:image/png;base64," + profilePicture}}
                   containerStyle={{alignSelf:"center",marginTop:scale(5)}}
                   size='large'
                   onPress={()=>openImagePickerAsync()}
                   />

       <Input
               value = {zipCode}
               placeholder="Zip Code" 
               inputStyle={{color:"black",height:scale(42)}}
               containerStyle={{marginRight:scale(2),marginLeft:scale(2),marginTop:scale(5)}}
               inputContainerStyle={{paddingLeft:scale(10),borderWidth:scale(1),borderColor:"#BDBDBD",borderRadius:scale(10),backgroundColor:"white"}}
               onChangeText={(text)=>{
                       setZipCode(text)
               }}
               errorMessage={zipcodeRegex.test(zipCode) === true || zipCode.length === 0?'':"Invalid zip code"}
               errorStyle={{fontSize:scale(12),marginBottom:scale(0)}}
           />    
           <Dropdown
               label="Country"
               data={dropdownData}
               enableSearch
               value={country}
               onChange={(e)=>{
                   console.log("country selected",e)
                   setCountry(e)
               }}
               floating
               rippleColor="#595959"
               elevation={scale(2)}
               showLoader={false}
               mainContainerStyle={{marginBottom:scale(15)}}
               textInputStyle={{height:scale(42),paddingTop:scale(1),paddingBottom:scale(1),backgroundColor:"white",marginLeft:scale(10),marginRight:scale(10),borderRadius:scale(7)}}
           />
       <View style={{flexDirection:"row",marginTop:scale(5)}}>
                   <Text style={{flex:1,color:"#8DC9AA",margin:scale(5),marginTop:scale(12),justifyContent:"center",textAlign:"center"}}>Gender</Text>
                   <ButtonGroup
                       onPress={index=>{
                           setGenderSelectedIndex(index)
                       }}
                       selectedIndex={genderSelectedIndex}
                       buttons={genderButtons}
                       containerStyle={{height:scale(30),flex:5}}
                       selectedButtonStyle={{backgroundColor:"#8DC9AA"}}
                       selectedTextStyle={{color:"black"}}
                       />
           </View>
           <View style={{flexDirection:"row",marginTop:scale(5)}}>
                   <Text style={{color:"#8DC9AA",margin:scale(5),marginLeft:scale(19),marginTop:scale(12),paddingRight:scale(30)}}>Age</Text>
                   <Input
                       value={age}
                       placeholder={"45"}
                       inputStyle={{color:"black",height:scale(42)}}
                       onChangeText={(text)=>{
                           if(!isNaN(text))
                               setAge(text)
                       }}
                       containerStyle={{alignSelf:"flex-start",width:scale(79),height:scale(29),marginBottom:scale(20)}}
                       inputContainerStyle={{paddingLeft:scale(10),borderWidth:scale(1),borderColor:"#BDBDBD",backgroundColor:"white"}} 
                       />
               </View>
               <View style={{flexDirection:"row",marginTop:scale(5)}}>
                   <Text style={{color:"#8DC9AA",margin:scale(5),marginLeft:scale(18),marginTop:scale(12),paddingRight:scale(15)}}>Weight</Text>
                   <Input
                       value={weight}
                       placeholder={"195"}
                       inputStyle={{color:"black",height:scale(42)}}
                       onChangeText={(text)=>{
                           if(!isNaN(text) )
                               setWeight(text)
                       }}
                       containerStyle={{alignSelf:"flex-start",width:scale(79),height:scale(29),marginBottom:scale(20)}}
                       inputContainerStyle={{paddingLeft:scale(10),borderWidth:scale(1),borderColor:"#BDBDBD",backgroundColor:"white"}}/>

                   <Text style={{color:"white",margin:scale(5),marginTop:scale(12),fontSize:scale(16)}}>Pounds</Text>

               </View>
           <View style={{flexDirection:"row",marginTop:scale(5)}}>
                   <Text style={{color:"#8DC9AA",margin:scale(5),marginTop:scale(12),marginLeft:scale(18),paddingRight:scale(16)}}>Height</Text>
                   <Input
                       value={heightinFeet}
                       placeholder={"5"}
                       inputStyle={{color:"black",height:scale(42)}}
                       onChangeText={(text)=>{
                       
                           if(!isNaN(text) )
                               setHeightinFeet(text)
                       }}
                       containerStyle={{alignSelf:"flex-start",width:scale(79),height:scale(29)}}
                       inputContainerStyle={{paddingLeft:scale(10),borderWidth:scale(1),borderColor:"#BDBDBD",backgroundColor:"white"}}
                       />
                       <Text style={{color:"white",margin:scale(5),marginTop:scale(12),fontSize:scale(16)}}>Feet</Text>
                       <Input
                           value={heightinInches}
                           placeholder={ "11"}
                           inputStyle={{color:"black",height:scale(42)}}
                           onChangeText={(text)=>{
                               if(!isNaN(text))
                                   setHeightinInches(text)
                           }}
                           containerStyle={{alignSelf:"flex-start",width:scale(79),height:scale(29)}}
                           inputContainerStyle={{paddingLeft:scale(10),borderWidth:scale(1),borderColor:"#BDBDBD",backgroundColor:"white"}}
                       />
                       <Text style={{color:"white",margin:scale(5),marginTop:scale(12),fontSize:scale(16)}}>Inches</Text>
               </View>
               <Button 
               TouchableComponent={TouchableOpacity}
               buttonStyle={{backgroundColor:registrationError === false?"#8DC9AA":"#EA2F11",width:scale(300), height:scale(52),borderRadius:scale(100),elevation:scale(200),alignItems:"center",justifyContent:'center',
                   shadowColor:"#000",shadowOffset:{width:scale(0),height:scale(2)},
                       shadowOpacity:0.1,shadowRadius:scale(2) ,elevation:scale(2),alignSelf:"center",marginTop:scale(30)}}
               title="Register"
               titleStyle={{color:"black"}}
               titleStyle={{color:registrationError === false?"black":"white"}}
               loading={isLoading}
               onPress={()=>{
                   if(zipcodeRegex.test(zipCode) === true && zipCode.length > 0
                       && country.length > 0 && age.length > 0 && weight.length > 0
                       && heightinFeet.length > 0 && heightinInches.length > 0)
                       {
                       
                       
                       
                           const userProfile = {
                                                   first_name:props.route.params.firstname,
                                                   last_name:props.route.params.lastname,
                                                   country:country,
                                                   zip_code:zipCode.replace(/\s+/g, ''),
                                                   user_type:USER_IS_PATIENT,
                                                   gender:genderSelectedIndex,
                                                   age:age,
                                                   weight:weight,
                                                   height_in_feet:heightinFeet,
                                                   height_in_inches:heightinInches
                                               }
                                               console.log("userProfile",userProfile)

                           AuthAPI.register({username:props.route.params.email.toLowerCase(),
                                                           password:props.route.params.pssword,
                                                           invite_token:props.route.params.registrationCode,
                                                           user_type:USER_IS_PATIENT,
                                                           user_profile:userProfile
                                                   }).then((result)=>{
                                                       console.log("registration method",result)
                                                       if(result === true){
                                                           store_user_information(userProfile);
                                                           store_profile_picture(profilePicture)
                                                           displayAlertMessage('Registration successful','You can now sign in',"success")
                                                           
                                                           props.navigation.navigate("LoginScreen")
                                                       }else{
                                                           setTimeout(()=>{
                                                               setRegistionError(false);  
                                                           },1000)
                                                           displayAlertMessage('Registration failed',"","error")
                                                         
                                                           setRegistionError(true);
                                                           setIsLoading(false)
                                                       }
                                                   }).finally(()=>setIsLoading(false)) 
                                                   setIsLoading(true)

                       }else{
                           displayAlertMessage('Required step','Complete all fields to register',"info")
                           

                           
                       }
               }}
               
               />
       </ScrollView>
            </SafeAreaView>
        </View>
        </KeyboardAvoidingView> 

    )
}
