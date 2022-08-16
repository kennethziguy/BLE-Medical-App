import React,{useState,useEffect} from 'react'
import { View,Dimensions,KeyboardAvoidingView } from 'react-native'
import {  Text, Input,Button,Avatar,ButtonGroup } from 'react-native-elements'
import { ScrollView,TouchableOpacity } from 'react-native-gesture-handler'
import { scale } from 'react-native-size-matters'
import { TextInput } from 'react-native-paper';
import {AreaOfService} from '../../model/Utils/AreaOfService'
import {
    Dropdown,
  } from 'sharingan-rn-modal-dropdown';
  import * as ImagePicker from 'expo-image-picker';
import {USER_IS_PATIENT,USER_IS_PROVIDER} from '../../redux/actions/UserDataStorageActions/type'
import { store_profile_picture, store_user_information } from '../../redux/actions/UserDataStorageActions/actions'
import * as AuthAPI from '../../apis/authentication/authentication'
import { SafeAreaView } from 'react-native'
 import { useToast } from 'native-base'
import { zipcodeRegex } from '../../model/Utils/validators'

export default function RegisterPatientProfile(props) {

    const [country,setCountry] = useState("US");
    const [dropdownData,setDropdownData] = useState(getDropdownData())
    const [zipCode,setZipCode] = useState('');
    const [profilePicture,setProfilePicture] = useState('');
    const [registrationError,setRegistionError] = useState(false)
    const [isLoading,setIsLoading] = useState(false)
    const toast = useToast()
  
    //Variables
    const {width,height} = Dimensions.get("window");
    const genderButtons = ['Male', 'Female', 'Other'];
    const initUserProfile = {};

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
        <View style={{flex:1,backgroundColor:"black"}}>
            <SafeAreaView style={{flex:1}}>

            <KeyboardAvoidingView style={{flex:1}} behavior="height" enabled={true}>

           <ScrollView >
                <Text h4 style={{color:"white",marginBottom:scale(20),marginTop:scale(50),alignSelf:"center"}}>Complete your profile information </Text>
            <Text style={{color:"white",fontSize:scale(12),alignSelf:"center"}}>Add an area of service for patients to find you</Text>
            <Avatar
                            rounded
                            source={profilePicture === undefined || profilePicture.length === 0 ?require("../../assets/icons/doctor.png"):{uri:"data:image/png;base64," + profilePicture}}
                            containerStyle={{alignSelf:"center",marginTop:scale(40)}}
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
                
                  <Button 
                        TouchableComponent={TouchableOpacity}
                        disabled={zipcodeRegex.test(zipCode) === true && zipCode.length > 0
                          && country.length > 0?false:true}
                        buttonStyle={{backgroundColor:registrationError === false?"#8DC9AA":"#EA2F11",width:scale(300), height:scale(52),borderRadius:scale(100),elevation:scale(200),alignItems:"center",justifyContent:'center',
                            shadowColor:"#000",shadowOffset:{width:scale(0),height:scale(2)},
                                shadowOpacity:0.1,shadowRadius:scale(2) ,elevation:scale(2),alignSelf:"center"}}
                        title="Register"
                        titleStyle={{color:registrationError === false?"black":"white"}}
                        loading={isLoading}
                        onPress={()=>{
                            if(zipcodeRegex.test(zipCode) === true && zipCode.length > 0
                                && country.length > 0 )
                                {
                                  
                                
                                   
                                    const userProfile = {
                                                            first_name:props.route.params.firstname,
                                                            last_name:props.route.params.lastname,
                                                            country:country,
                                                            zip_code:zipCode.replace(/\s+/g, ''),
                                                            user_type:USER_IS_PROVIDER
                                                        }
                                                        console.log("userProfile",userProfile)

                                    AuthAPI.register({username:props.route.params.email.toLowerCase(),
                                                                      password:props.route.params.pssword,
                                                                      invite_token:props.route.params.registrationCode,
                                                                      user_type:USER_IS_PROVIDER,
                                                                      user_profile:userProfile
                                                            }).then((result)=>{
                                                                console.log("registration method",result)
                                                                if(result === true){
                                                                    props.navigation.navigate("LoginScreen")
                                                                }else{
                                                                    setTimeout(()=>{
                                                                        setRegistionError(false);  
                                                                    },1000)
                                                                    toast.show({
                                                                      description:"Registration failed"
                                                                    })
                                                                    setRegistionError(true);
                                                                    setIsLoading(false)
                                                                }
                                                            }).finally(()=>setIsLoading(false)) 
                                                            setIsLoading(true)

                                }else{
                                  toast.show({
                                    title:'Required step',
                                    description:"You must add an area of service"
                                  }) 
                                }
                        }}
                        
                        />
                </ScrollView>
                </KeyboardAvoidingView> 
            </SafeAreaView>
        </View>
    )
}
