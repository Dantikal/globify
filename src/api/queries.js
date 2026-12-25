import { queryOptions, keepPreviousData, useMutation, useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { api } from './client'

const list = (name) => (lang) =>
  queryOptions({
    queryKey: [name, lang],
    queryFn: ({ signal }) => api.get(`/${name}`, { params: { lang }, signal }).then((r) => r.data),
    placeholderData: keepPreviousData,
  })

export const countriesQuery = list('countries')
export const mentorsQuery = list('mentors')
export const servicesQuery = list('services')
export const reviewsQuery = list('reviews')
export const faqQuery = list('faq')
export const countryQuery = (slug) => (lang) =>
  queryOptions({
    queryKey: ['countries', slug, lang],
    queryFn: ({ signal }) =>
      api.get(`/countries/${encodeURIComponent(slug)}`, { params: { lang }, signal }).then((r) => r.data),
  })

const useLang = () => useTranslation().i18n.language

export const useCountries = () => useQuery(countriesQuery(useLang()))
export const useMentors = () => useQuery(mentorsQuery(useLang()))
export const useServices = () => useQuery(servicesQuery(useLang()))
export const useReviews = () => useQuery(reviewsQuery(useLang()))
export const useFaq = () => useQuery(faqQuery(useLang()))
export const useCountry = (slug) => useQuery(countryQuery(slug)(useLang()))

export const useCreateLead = () => useMutation({ mutationFn: (lead) => api.post('/leads', lead).then((r) => r.data) })
export const sendQuizResult = (payload) => api.post('/quiz/result', payload)
