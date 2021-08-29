import React,{useState,useEffect} from 'react'
import { View, Text,Image,ScrollView,TouchableOpacity,KeyboardAvoidingView,SafeAreaView } from 'react-native'
import {Divider,Avatar,Input,Button,ButtonGroup} from 'react-native-elements'
import CompanySignatureComponent from '../../components/CompanySignatureComponent'
import {set_selected_provider, set_selected_provider_img, store_profile_picture, store_user_information} from '../../redux/actions/UserDataStorageActions/actions'
import {updateUserSettings} from '../../redux/actions/UserDataStorageActions/actions'
import {update_auth_state} from "../../redux/actions/AuthActions/authActions"
import {connect} from 'react-redux';
import {MainUserManagement} from "../../model/UserManagement/MainUserManagement"
import {update_user_profile, upload_profile_img} from '../../apis/userprofile/Profile'
import { update_internet_state } from '../../redux/actions/AppState/actions';
import NoInternetModal from '../../components/NoInternetModal';
import * as ImagePicker from 'expo-image-picker';
import {AreaOfService} from '../../model/Utils/AreaOfService'
import {
    Dropdown,
  } from 'sharingan-rn-modal-dropdown';
import { scale } from 'react-native-size-matters'
import CentreAIBack from '../../components/CentreAIBack'
import { Platform } from 'react-native'
import { zipcodeRegex } from '../../model/Utils/validators'

function PatientProfileScreen(props) {

    const userManager = new MainUserManagement(props.userProfile);
    
    const [weight,setWeight] = useState(userManager.getSignedUser_weight());
    const [heightinFeet,setHeightinFeet] = useState(userManager.getSignedUser_height_in_feet());
    const [heightinInches,setHeightinInches] = useState(userManager.getSignedUser_height_in_inches());
    const [genderSelectedIndex,setGenderSelectedIndex] = useState(userManager.getSignedUser_gender());
    const [age,setAge] = useState(userManager.getSignedUser_age())
    const [firstname,setFirstName] = useState(userManager.getSignedUser_firstName());
    const [lastname,setLastName] = useState(userManager.getSignedUser_last_name());
    const [zipCode,setZipCode] = useState(userManager.getSignedUser_zip_code());
    const [country,setCountry] = useState(userManager.getSignedUser_country())
    const [profilePicture,setProfilePicture] = useState(props.profilePicture)
    const [isLoading,setIsLoading] = useState(false)
    const [dropdownData,setDropdownData] = useState(getDropdownData())

    const selectedProvider = getSelectProviderObj();
    console.log("selectedProvider Img",selectedProvider)
    const selectedProviderImg = getSelectedProviderImg();
  
    // useEffect(()=>{

    // },[props.route.params.selectedProvider])
    

    
    const genderButtons = ['Male', 'Female', 'Other'];

    //Methods
    let openImagePickerAsync = async () => {
        let permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
        if (permissionResult.granted === false) {
          console.log("Permission to access camera roll is required!");
          alert('Reactivate photo library permission in your phone settings to upload a new profile picture')
          return;
        }
    
        let pickerResult = await ImagePicker.launchImageLibraryAsync({base64:true,quality:0.4});
        if(pickerResult.base64 !== undefined)
            setProfilePicture(pickerResult.base64)
      }
    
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
          return result
      }

      function getSelectProviderObj(){
          try{
            return props.route.params.selectedProvider.profile;
          }catch(err){
            return props.selectedProvider;
          }
      }
    function getSelectedProviderImg(){
       return props.route.params === null || props.route.params === undefined? props.selectedProviderImg === null || props.selectedProviderImg === undefined || props.selectedProviderImg === ""?"":props.selectedProviderImg :props.route.params.selectedProviderImg
    }
    return (
        <KeyboardAvoidingView behavior={Platform.OS === 'android'?"height":"padding"} contentContainerStyle={{flex:1}} style={{flex:1,backgroundColor:"#000000"}}> 
            <SafeAreaView style={{flex:1}}>
            <CentreAIBack navigation ={props.navigation}/>
            <View style={{flex:3}}>
            
                <ScrollView showsHorizontalScrollIndicator={false} showsVerticalScrollIndicator={false} > 
                
                <View style={{backgroundColor:"#43464B",paddingBottom:scale(20),margin:scale(20)}}>
                    <Text style={{fontSize:scale(21),color:"white",textAlign:"center",paddingTop:scale(5)}}>Health Profile</Text> 
                    <Avatar
                            rounded
                            source={profilePicture === undefined || profilePicture.length === 0 ?require("../../assets/icons/dummy_profile_pic.png"):{uri:"data:image/png;base64," + profilePicture}}
                            containerStyle={{alignSelf:"center",marginTop:scale(20)}}
                            size={scale(50)}
                            onPress={()=>openImagePickerAsync()}
                            />
                    <Text style={{alignSelf:"center",color:"#CCFFE5",fontSize:scale(18),marginTop:scale(10)}}>{firstname + " " + lastname}</Text>
                    <Text style={{alignSelf:"center",color:"#CCFFE5",fontSize:scale(18),marginTop:scale(2)}}>{userManager.getUserType()}</Text>
                    <View style={{flex:1}}>
                    <Input
                        value={firstname}
                        placeholder={"First Name"} 
                        inputStyle={{color:"black",height:scale(42),fontSize:scale(16)}}
                        containerStyle={{marginRight:scale(2),marginLeft:scale(2),marginBottom:scale(-10),marginTop:scale(10)}}
                        inputContainerStyle={{paddingLeft:scale(10),borderWidth:scale(1),borderColor:"#BDBDBD",borderRadius:scale(10),backgroundColor:"white"}}
                        onChangeText={(text)=>{
                            setFirstName(text)
                        }}
                    />
                    <Input
                    value={lastname}
                    placeholder={"Last Name"} 
                    inputStyle={{color:"black",height:scale(42),fontSize:scale(16)}}
                    containerStyle={{marginRight:scale(2),marginLeft:scale(2),marginBottom:scale(-10)}}
                    inputContainerStyle={{paddingLeft:scale(10),borderWidth:scale(1),borderColor:"#BDBDBD",borderRadius:scale(10),backgroundColor:"white"}}
                    onChangeText={(text)=>{
                        setLastName(text)
                    }}
                    />
                    <Input
                        value = {zipCode}
                        placeholder={"Zip Code"} 
                        inputStyle={{color:"black",height:scale(42),fontSize:scale(16)}}
                        containerStyle={{marginRight:scale(2),marginLeft:scale(2),marginBottom:scale(-10)}}
                        inputContainerStyle={{paddingLeft:scale(10),borderWidth:scale(1),borderColor:"#BDBDBD",borderRadius:scale(10),backgroundColor:"white"}}
                        onChangeText={(text)=>{
                                setZipCode(text)
                        }}
                        errorMessage={zipcodeRegex.test(zipCode) === true || zipCode.length === 0?'':"Invalid zip code"}
                        errorStyle={{fontSize:scale(12),marginBottom:scale(20)}}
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
                    textInputStyle={{height:scale(42),paddingTop:scale(1),paddingBottom:scale(1),backgroundColor:"white",marginLeft:scale(10),marginRight:scale(10),borderRadius:scale(7),marginTop:scale(-10),fontSize:scale(16)}}
                />
                   
                     <Divider style={{height:scale(2),marginRight:scale(30),marginLeft:scale(30),marginTop:scale(10)}}/>
                        <View style={{flexDirection:"row",alignContent:"center",justifyContent:"center"}}>
                            <Text style={{color:"#8DC9AA",textAlignVertical:"center",marginTop:scale(20),marginRight:scale(10),marginLeft:scale(10),fontSize:scale(12)}}>Doctor</Text>
                            {(Object.keys(selectedProvider).length > 0 && selectedProvider !== undefined) ?
                               <>
                               <Avatar
                                rounded
                                source={selectedProviderImg === undefined || selectedProviderImg === null ||selectedProviderImg === "" ?require("../../assets/icons/doctor.png"):{uri: `data:image/png;base64,${selectedProviderImg}`}}
                                containerStyle={{alignSelf:"center",marginTop:scale(5),marginRight:scale(5),marginLeft:scale(5)}}
                                size={scale(32)}
                            />
                            <Text accessible={true} adjustsFontSizeToFit={true} allowFontScaling={true} style={{color:"white",textAlign:"center",marginTop:scale(5),width:scale(100),fontSize:scale(10)}}>{`Dr. ${selectedProvider.first_name} ${selectedProvider.last_name}\nCardiologist`}</Text>

                               </>:<></>}
                            <Button 
                            TouchableComponent={TouchableOpacity}
                            buttonStyle={{backgroundColor:"#E5E1E6",width:scale(94), height:scale(36),borderRadius:scale(100),elevation:scale(200),alignItems:"center",justifyContent:'center',
                            shadowColor:"#000",shadowOffset:{width:scale(0),height:scale(2)},
                            shadowOpacity:0.1,shadowRadius:scale(2) ,elevation:scale(2),alignSelf:"center",marginTop:scale(10),marginRight:scale(10),marginLeft:scale(10)}}
                            title="Choose"
                            titleStyle={{color:"black",fontSize:scale(16)}}
                            onPress={()=>{
                                if(zipcodeRegex.test(zipCode) === false || country.length === 0){
                                    alert("zip code and country are required")
                                    return;
                                }else{
                                    props.navigation.navigate("ChooseProviderScreen",{zipCode:zipCode,countryId:country})

                                }

                                
                            }}
                            />
                            
                        </View>
                     <Divider style={{height:scale(2),marginRight:scale(30),marginLeft:scale(30),marginTop:scale(10)}}/>
                     <Button 
                            TouchableComponent={TouchableOpacity}
                            buttonStyle={{backgroundColor:"#E5E1E6",width:scale(200), height:scale(40),borderRadius:scale(100),elevation:scale(200),alignItems:"center",justifyContent:'center',
                            shadowColor:"#000",shadowOffset:{width:scale(0),height:scale(2)},
                            shadowOpacity:0.1,shadowRadius:scale(2) ,elevation:scale(2),alignSelf:"center",marginTop:scale(10),marginRight:scale(10),marginLeft:scale(10)}}
                            title="Emergency Information"
                            titleStyle={{color:"black",fontSize:scale(16)}}
                            onPress={()=>props.navigation.navigate("EmergencyInformationScreen")}
                            />
                        <View style={{flexDirection:"row",marginTop:scale(5)}}>
                            <Text  style={{flex:1,color:"#8DC9AA",margin:scale(5),marginTop:scale(12),justifyContent:"center",textAlign:"center",fontSize:scale(12)}}>Gender</Text>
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
                            <Text style={{color:"#8DC9AA",margin:scale(5),marginLeft:scale(18),marginTop:scale(12),paddingRight:scale(30),fontSize:scale(12)}}>Age</Text>
                            <Input
                                value={age}
                                placeholder={"45"}
                                inputStyle={{color:"black",height:scale(42),fontSize:scale(16)}}
                                onChangeText={(text)=>{
                                    if(!isNaN(text))
                                        setAge(text)
                                }}
                                containerStyle={{alignSelf:"flex-start",width:scale(79),height:scale(29),marginBottom:scale(20)}}
                                inputContainerStyle={{paddingLeft:scale(10),borderWidth:scale(1),borderColor:"#BDBDBD",backgroundColor:"white"}} 
                                />
                        </View>
                        <View style={{flexDirection:"row",marginTop:scale(5)}}>
                            <Text style={{color:"#8DC9AA",margin:scale(5),marginLeft:scale(18),marginTop:scale(12),paddingRight:scale(15),fontSize:scale(12)}}>Weight</Text>
                            <Input
                                value={weight}
                                placeholder={"195"}
                                inputStyle={{color:"black",height:scale(42),fontSize:scale(16)}}
                                onChangeText={(text)=>{
                                    if(!isNaN(text) )
                                        setWeight(text)
                                }}
                                containerStyle={{alignSelf:"flex-start",width:scale(79),height:scale(29),marginBottom:scale(20)}}
                                inputContainerStyle={{paddingLeft:scale(10),borderWidth:scale(1),borderColor:"#BDBDBD",backgroundColor:"white"}}/>

                            <Text style={{color:"white",margin:scale(5),marginTop:scale(12),fontSize:scale(12)}}>Pounds</Text>

                        </View>
                        <View style={{flexDirection:"row",marginTop:scale(5)}}>
                            <Text style={{color:"#8DC9AA",margin:scale(5),marginLeft:scale(18),marginTop:scale(12),paddingRight:scale(15),fontSize:scale(12)}}>Height</Text>
                            <Input
                                value={heightinFeet}
                                placeholder={"5"}
                                inputStyle={{color:"black",height:scale(42),fontSize:scale(16)}}
                                onChangeText={(text)=>{
                                  
                                    if(!isNaN(text) )
                                        setHeightinFeet(text)
                                }}
                                containerStyle={{alignSelf:"flex-start",width:scale(79),height:scale(29)}}
                                inputContainerStyle={{paddingLeft:scale(10),borderWidth:scale(1),borderColor:"#BDBDBD",backgroundColor:"white"}}
                                />
                                 <Text style={{color:"white",margin:scale(5),marginTop:scale(12),fontSize:scale(12),marginLeft:scale(-2)}}>Feet</Text>
                                 <Input
                                    value={heightinInches}
                                    placeholder={ "11"}
                                    inputStyle={{color:"black",height:scale(42),fontSize:scale(16)}}
                                    onChangeText={(text)=>{
                                        if(!isNaN(text))
                                            setHeightinInches(text)
                                    }}
                                    containerStyle={{alignSelf:"flex-start",width:scale(79),height:scale(29),marginLeft:scale(-7)}}
                                    inputContainerStyle={{paddingLeft:scale(10),borderWidth:scale(1),borderColor:"#BDBDBD",backgroundColor:"white"}}
                                />
                                 <Text style={{color:"white",margin:scale(5),marginTop:scale(12),marginLeft:scale(-2),fontSize:scale(12)}}>Inches</Text>
                        </View>
                        
                    </View>
                </View>
                
               

                </ScrollView>
            
            </View>
           
         <View style={{flex:1,marginTop:7}}>
                <Button 
                        TouchableComponent={TouchableOpacity}
                        buttonStyle={{backgroundColor:"#8DC9AA",width:scale(300), height:scale(52),borderRadius:scale(100),elevation:scale(200),alignItems:"center",justifyContent:'center',
                        shadowColor:"#000",shadowOffset:{width:scale(0),height:scale(2)},
                        shadowOpacity:0.1,shadowRadius:scale(2) ,elevation:scale(2),alignSelf:"center"}}
                        title="Save"
                        titleStyle={{color:"black",fontSize:scale(16)}}
                        loading={isLoading}
                        onPress={()=>{
                            if(firstname !== null && firstname !== undefined &&
                                lastname !== null && lastname !== undefined
                            && firstname.length > 0 && lastname.length > 0  
                            && zipcodeRegex.test(zipCode) &&
                            country !== null && country !== undefined && country.length > 0 &&
                            age !== null && age !== undefined && age.length>0 &&
                            weight !== null && weight !== undefined && weight.length>0 &&
                            heightinFeet !== null && heightinFeet !== undefined && heightinFeet.length>0 &&
                            heightinInches !== null && heightinInches !== undefined && heightinInches.length>0 )
                             {
                                const updatedUserProfile = props.userProfile;
                                
                                updatedUserProfile['first_name'] = firstname;   
                                updatedUserProfile['last_name'] = lastname;  
                                updatedUserProfile['zip_code'] = zipCode;
                                updatedUserProfile['country'] = country;
                                updatedUserProfile['gender'] = genderSelectedIndex;
                                updatedUserProfile['age'] = age;
                                updatedUserProfile['weight'] = weight;
                                updatedUserProfile['height_in_feet'] = heightinFeet;
                                updatedUserProfile['height_in_inches'] = heightinInches;
                        update_user_profile(updatedUserProfile,props.token).then(()=>{
                            return upload_profile_img(props.token,profilePicture)
                        }).then(()=>{
                            

                            store_user_information(updatedUserProfile)
                        store_profile_picture(profilePicture)
                       

                        set_selected_provider(selectedProvider)
                        set_selected_provider_img(selectedProviderImg)
                        }).finally(()=>{
                            setIsLoading(false)
                            props.navigation.goBack()
                        })
                        setIsLoading(true)
                             }
                           
                        }}/>
                    <Button 
                        TouchableComponent={TouchableOpacity}
                        buttonStyle={{backgroundColor:"#E5E1E6",width:scale(300), height:scale(52),borderRadius:scale(100),elevation:scale(200),alignItems:"center",justifyContent:'center',
                        shadowColor:"#000",shadowOffset:{width:scale(0),height:scale(2)},
                        shadowOpacity:0.1,shadowRadius:scale(2) ,elevation:scale(2),alignSelf:"center",marginTop:scale(10)}}
                        title="Reset Password"
                        titleStyle={{color:"black",fontSize:scale(16)}}
                        onPress={()=>props.navigation.navigate("ForgotPasswordScreen")}
                        
                        />
                    
 
           </View>
           <NoInternetModal visible={props.hasInternet}/> 
            </SafeAreaView>
        </KeyboardAvoidingView>
    )
}

const mapStateToProps = state=>({
    userProfile:state.userDataStorageObject.userProfile,
    userSettings :state.userDataStorageObject.userSettings,
    token: state.authRespObject.token,
    hasInternet: state.appStateObject.hasInternet,
    profilePicture:state.userDataStorageObject.profilePicture,
    selectedProvider:state.userDataStorageObject.selectedProvider,
    selectedProviderImg:state.providerReducer.selectedProviderImg
})
export default connect(mapStateToProps,{
    updateUserSettings,
    store_user_information,
    update_auth_state,
    update_internet_state,
    store_profile_picture,
    set_selected_provider
})(PatientProfileScreen)