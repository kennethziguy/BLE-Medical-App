import { View, Text,Dimensions,StyleSheet } from 'react-native'
import React,{useState,useRef, memo, useCallback} from 'react'
import SlidingUpPanel from 'rn-sliding-up-panel';
import { TouchableOpacity } from 'react-native-gesture-handler'
import {RadioButton} from 'react-native-paper'
import {Avatar,Button} from 'react-native-elements'
import { scale } from 'react-native-size-matters';
import DatePicker  from 'react-native-date-picker'
import moment from 'moment';
import { FilterAnomalyList } from './FilterAnomalyList';

export default function FilterLabeledData({selectedFilter,setSelectedFilter,filters,slidingPannelRef,navigation}){
    const {type='ALL'} = selectedFilter
    const [checked, setChecked] = useState(type);
    const [reviewChecked, setReviewedChecked] = useState(type);
    const [open, setOpen] = useState(false)
    const ReviewFilters = ['All',"Needs Review","Reviewed"]
    
    function CancelButton(){
        return(
          <View style={{width:'90%',paddingTop:'5%',alignItems:'flex-end'}}>
             <TouchableOpacity onPress={()=>{
                slidingPannelRef.current.hide()
                slidingPannelRef.current.hide()
               }}>
             <Avatar 
                  source={require("../../../../../../assets/icons/close.png")}
                  containerStyle={{}}
  
                  size='small'
                  avatarStyle={{
                    resizeMode:'contain',
                    tintColor:'grey',
                    width:'60%'
                  }}
              
                
                />    
             </TouchableOpacity>
        </View>
        )
      }

    function ReviewFilter(){
        return(
            <View style={{}}>
                 <Text allowFontScaling={true} numberOfLines={1} style={[styles.filterTitle]}>Filter By Reviewed Item</Text>
                 <View style={{alignItems:'center'}}>
                 {ReviewFilters.map((v,i)=>{
                        return(
                            <TouchableOpacity style={{height:scale(40),flexDirection:'row',width:'90%',backgroundColor:'#262626',borderBottomColor:'black',borderWidth:scale(1)}} onPress={() => {
                                FilterAnomalyList.setFilterReview(v)
                                setReviewedChecked(v)
                                }}>
                                <Text allowFontScaling={true} numberOfLines={1} style={[styles.anomalyFilter]}>{v}</Text>

                            <RadioButton
                                value={`${v}`}
                                status={ `${reviewChecked}`.toLocaleLowerCase() === `${v}`.toLocaleLowerCase() ? 'checked' : 'unchecked' }
                               
                                color='#FAFAFA'
                                uncheckedColor='white'
                                
                            />
                            </TouchableOpacity>
                        )
                        })}
                 </View>
            </View>
        )
    }

    function ChooseAnomalyFilter(){
        return(
            <View style={{}}>

            <Text allowFontScaling={true} numberOfLines={1} style={[styles.filterTitle]}>Choose Anomalies</Text>

                  <View style={{alignItems:'center'}}>
                      {filters.map((v,i)=>{
                      return(
                          <TouchableOpacity style={{height:scale(40),flexDirection:'row',width:'90%',backgroundColor:'#262626',borderBottomColor:'black',borderWidth:scale(1)}} onPress={() => {
                              FilterAnomalyList.setAnomalyTypeFilter(v)
                              setChecked(v)
                              }}>
                              <Text allowFontScaling={true} numberOfLines={1} style={[styles.anomalyFilter]}>{v}</Text>

                          <RadioButton
                              value={`${v}`}
                              status={ `${checked}`.toLocaleLowerCase() === `${v}`.toLocaleLowerCase() ? 'checked' : 'unchecked' }
                             
                              color='#FAFAFA'
                              uncheckedColor='white'
                              
                          />
                          </TouchableOpacity>
                      )
                      })}
                  </View>
            </View>
        )
    }

    function ComposedHeaderText({title}){
        const [date, setDate] = useState(null)
        const [time,setTime] = useState(null)
        const [open, setOpen] = useState(false)

        function CancellableTimeFilter({time}){
            return(
              <View style={{flexDirection:'row',width:'70%',justifyContent:'center',alignSelf:'center',backgroundColor:'#262626',height:scale(30),marginTop:-scale(10)}}>
                    <Text allowFontScaling={true} numberOfLines={1} style={{color:'white',alignSelf:'center',fontWeight:'bold'}}>{
                    moment(time).format('hh:mm a')
                }</Text>
                 <Avatar 
                            source={require("../../../../../../assets/icons/close.png")}
                            size='small'
                            avatarStyle={{
                            resizeMode:'contain',
                                height:'60%',
                                tintColor:'white',
                                marginTop:'20%',
                                alignSelf:'flex-end',
                                marginLeft:'60%',
                            }}
                            onPress={()=>{
                                setTime(null)
                                FilterAnomalyList.setTimeFilter(null)

                            }}
                        
                        />   
              </View>
            )
        }
        function CancellableDateFilter({date}){
            return(
              <View style={[[{flexDirection:'row',width:'70%',justifyContent:'center',alignSelf:'center',backgroundColor:'#262626',height:scale(30),}]]}>
                    <Text allowFontScaling={true} numberOfLines={1} style={{color:'white',alignSelf:'center',fontWeight:'bold'}}>{
                    moment(date).format('MMMM DD YYYY')
                }</Text>
                 <Avatar 
                            source={require("../../../../../../assets/icons/close.png")}
                            size='small'
                            avatarStyle={{
                            resizeMode:'contain',
                                height:'60%',
                                tintColor:'white',
                                marginTop:'10%',
                                alignSelf:'flex-end',
                                marginLeft:'60%',
                            }}
                            onPress={()=>{
                                setDate(null)
                                FilterAnomalyList.setDateFilter(null)

                            }}
                        
                        />   
              </View>
            )
        }
        return(
            <View style={{flex:1}}>
            <TouchableOpacity style={{flexDirection:'row',justifyContent:'flex-start'}} onPress={()=>{
                                setOpen(!open)
                            }}>
            <Text allowFontScaling={true} numberOfLines={1} style={[styles.filterTitle]}>{title}</Text>
            <View style={{justifyContent:'center',height:'80%'}}>
                <Avatar 
                            source={require("../../../../../../assets/icons/add.png")}
                            size='small'
                            avatarStyle={{
                            resizeMode:'contain',
                                height:'40%',
                                marginLeft:-scale(18)
                            }}
                            
                        
                        />    
            </View>
            </TouchableOpacity >
             {
                 time !== null?<CancellableTimeFilter time={time}/>:date!==null?<CancellableDateFilter date={date}/>:<></>

             }               

          {
              title === 'Date Filter'?  <DatePicker
              modal
              open={open}
              date={date === null?new Date():date}
              mode='date'
              onConfirm={(date) => {
                FilterAnomalyList.setDateFilter(date)
                setOpen(false)
                setDate(date)
              }}
              onCancel={() => {
                FilterAnomalyList.setDateFilter(null)
                setOpen(false)
                setDate(null)
              }}
          />:  <DatePicker
          modal
          mode='time'
          open={open}
          date={date === null?new Date():date}
          onConfirm={(date) => {
            FilterAnomalyList.setTimeFilter(date)
            setOpen(false)
            setTime(date)
          }}
          onCancel={() => {
            FilterAnomalyList.setTimeFilter(null)
            setOpen(false)
            setTime(null)

          }}
      />
          }
        </View>
        )
    }
    const ComposedHeaderTextMemo = useCallback(ComposedHeaderText,[])

    return(
         <SlidingUpPanel ref={slidingPannelRef} allowDragging={false}
         height={Dimensions.get('screen').height }
         containerStyle={{backgroundColor:'#0D0D0D'}}
         draggableRange={{top:Dimensions.get('screen').height ,bottom:0}}
         friction={10}
         >
            <View style={{flex:2}}>
                
                <CancelButton/>
                        <ChooseAnomalyFilter/>
                        <ReviewFilter/>
                        <ComposedHeaderTextMemo title='Date Filter'/>
                        <ComposedHeaderTextMemo title='Time Filter'/>
           
            </View>

            <TouchableOpacity containerStyle={{
                  alignSelf:'center',width:'30%',
                  alignItems:'center',height:'7%',marginBottom:scale(20),
                  backgroundColor:'#8C8C8C',
                }} onPress={() => {
                    if(slidingPannelRef.current === undefined)return;
  
                    slidingPannelRef.current.hide()
                    slidingPannelRef.current.hide()
                    setTimeout(()=>{
                        const filters = FilterAnomalyList.getActiveFilter()
                        // console.log('BBB__________FilterLabeledData',filters)

                      setSelectedFilter(filters)
                      setChecked(`${checked}`)

                    },600)
                    
                    

                  }} >
                         <Text style={{color:'black',flex:1,alignSelf:'center',lineHeight:scale(30),textAlign:'center',fontSize:scale(16),textAlignVertical:'center'}}>Search</Text>

                  </TouchableOpacity>
        </SlidingUpPanel>
     
    )
  }
  const styles = StyleSheet.create({
      filterResultText:{
        textAlign:'center',
        fontSize:scale(15),
        opacity:0.8,
        color:'white',
        borderRadius:scale(15),
        height:scale(40),
        paddingTop:'2%',
      },
      anomalyFilter:{
          color:'white',
          textAlign:'center',
          fontSize:scale(15),
          padding:scale(10),
          borderRadius:scale(15),
          width:'70%',
          opacity:0.8,
          fontWeight:'bold'

      },
      filterTitle:{
          textAlign:'left',
          fontSize:scale(15),
          fontWeight:'bold',
          padding:scale(10),
          marginBottom:'3%',
          color:'white',
          borderRadius:scale(15)
        }
  })