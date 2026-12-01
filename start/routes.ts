/*
|--------------------------------------------------------------------------
| Routes file
|--------------------------------------------------------------------------
*/

import router from '@adonisjs/core/services/router'

const CalendarController = () => import('#controllers/calendar_controller')
const EntriesController = () => import('#controllers/entries_controller')
const CompanionsController = () => import('#controllers/companions_controller')
const PhotosController = () => import('#controllers/photos_controller')

router.get('/', [CalendarController, 'index']).as('calendar')

router
  .group(() => {
    router.get('/', [EntriesController, 'show']).as('day.show')
    router.get('/editar', [EntriesController, 'edit']).as('day.edit')
    router.post('/', [EntriesController, 'update']).as('day.update')
    router.post('/drippia', [EntriesController, 'importDrippia']).as('day.drippia')
    router.post('/acompanantes', [CompanionsController, 'store']).as('companions.store')
    router.post('/fotos', [PhotosController, 'store']).as('photos.store')
  })
  .prefix('/dia/:day')
  .where('day', router.matchers.number())

router.post('/acompanantes/:id/eliminar', [CompanionsController, 'destroy']).as('companions.destroy')
router.post('/fotos/:id/eliminar', [PhotosController, 'destroy']).as('photos.destroy')
router.get('/recuerdos/:file', [PhotosController, 'serve']).as('photos.serve')
