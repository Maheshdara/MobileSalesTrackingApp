import { User } from '../models/User';
import { Service } from '../models/Service';
import { Sale } from '../models/Sale';
import { BusinessSettings } from '../models/BusinessSettings';

const DEFAULT_SERVICE_PROFITS: Record<string, number> = {
  'Website Development': 20,
  'Mobile App Development': 25,
  'UI/UX Design': 15,
  'SEO Optimization': 30,
  'Annual Maintenance': 15,
};

export const seedInitialData = async (): Promise<void> => {
  try {
    let admin = await User.findOne({ email: 'admin@salesflow.com' });
    if (!admin) {
      admin = await User.create({
        name: 'Mahesh Admin',
        email: 'admin@salesflow.com',
        password: 'password123',
        role: 'admin',
      });
      console.log('Seeded default admin user: admin@salesflow.com / password123');
    }

    const existingSettings = await BusinessSettings.findOne({
      userId: admin._id,
    });
    if (!existingSettings) {
      await BusinessSettings.create({
        businessName: 'Mahesh Digital Services',
        currency: 'INR',
        shopAddress: '123 MG Road, Bengaluru, Karnataka 560001',
        contactNumber: '+91 98765 43210',
        gstNumber: '',
        shopLogo: '',
        userId: admin._id,
      });
    } else if (!existingSettings.shopAddress && !existingSettings.contactNumber) {
      existingSettings.shopAddress = '123 MG Road, Bengaluru, Karnataka 560001';
      existingSettings.contactNumber = '+91 98765 43210';
      await existingSettings.save();
    }

    const serviceCount = await Service.countDocuments();
    if (serviceCount === 0) {
      const services = await Service.insertMany([
        {
          name: 'Website Development',
          defaultPrice: 15000,
          defaultProfitPercentage: 20,
          isActive: true,
        },
        {
          name: 'Mobile App Development',
          defaultPrice: 35000,
          defaultProfitPercentage: 25,
          isActive: true,
        },
        {
          name: 'UI/UX Design',
          defaultPrice: 8000,
          defaultProfitPercentage: 15,
          isActive: true,
        },
        {
          name: 'SEO Optimization',
          defaultPrice: 5000,
          defaultProfitPercentage: 30,
          isActive: true,
        },
        {
          name: 'Annual Maintenance',
          defaultPrice: 6000,
          defaultProfitPercentage: 15,
          isActive: true,
        },
      ]);
      console.log(`Seeded ${services.length} default services`);

      const saleCount = await Sale.countDocuments();
      if (saleCount === 0) {
        const now = new Date();
        const daysAgo = (d: number) =>
          new Date(
            Date.UTC(
              now.getUTCFullYear(),
              now.getUTCMonth(),
              now.getUTCDate() - d,
              12,
              0,
              0
            )
          );

        const buildSeedSale = (
          serviceIdx: number,
          amount: number,
          customerName: string,
          customerPhone: string,
          remarks: string,
          paymentDetails: string,
          daysBack: number
        ) => {
          const svc = services[serviceIdx];
          const pct = svc.defaultProfitPercentage;
          return {
            serviceId: svc._id,
            serviceName: svc.name,
            defaultPrice: svc.defaultPrice,
            defaultProfitPercentage: pct,
            amount,
            profitPercentage: pct,
            profitAmount: Math.round(((amount * pct) / 100) * 100) / 100,
            customerName,
            customerPhone,
            remarks,
            paymentDetails,
            saleDate: daysAgo(daysBack),
          };
        };

        await Sale.insertMany([
          buildSeedSale(
            0,
            15000,
            'ABC Company',
            '+91 98450 11122',
            'Advance payment',
            'UPI - Paid',
            0
          ),
          buildSeedSale(
            2,
            9500,
            'Nova Retail',
            '+91 98450 22233',
            'Dashboard redesign',
            'Bank Transfer - Paid',
            0
          ),
          buildSeedSale(
            1,
            32000,
            'QuickMart Logistics',
            '+91 98450 33344',
            'Phase 1 milestone',
            'NEFT - Paid',
            1
          ),
          buildSeedSale(
            3,
            5000,
            'GreenLeaf Organics',
            '+91 98450 44455',
            'Monthly SEO package',
            'Cash - Paid',
            3
          ),
          buildSeedSale(
            0,
            18000,
            'Skyline Builders',
            '+91 98450 55566',
            'Custom portfolio site',
            'UPI - Paid',
            5
          ),
          buildSeedSale(
            4,
            6000,
            'Apex Clinic',
            '+91 98450 66677',
            'Yearly AMC renewal',
            'Card - Paid',
            10
          ),
        ]);
        console.log('Seeded 6 sample sales entries');
      }
    } else {
      // Backfill existing services & sales that were created before profit percentage support
      const existingServices = await Service.find();
      const svcProfitMap = new Map<string, number>();

      for (const svc of existingServices) {
        if (
          svc.defaultProfitPercentage === undefined ||
          svc.defaultProfitPercentage === 0
        ) {
          const fallbackPct = DEFAULT_SERVICE_PROFITS[svc.name] ?? 15;
          svc.defaultProfitPercentage = fallbackPct;
          await svc.save();
        }
        svcProfitMap.set(svc._id.toString(), svc.defaultProfitPercentage);
      }

      const salesNeedingBackfill = await Sale.find({
        $or: [
          { profitAmount: { $exists: false } },
          { profitPercentage: { $exists: false } },
        ],
      });

      for (const sale of salesNeedingBackfill) {
        const pct = svcProfitMap.get(sale.serviceId.toString()) ?? 15;
        sale.defaultProfitPercentage = pct;
        sale.profitPercentage = pct;
        sale.profitAmount = Math.round(((sale.amount * pct) / 100) * 100) / 100;
        await sale.save();
      }
    }
  } catch (error) {
    console.error('Seed error:', error);
  }
};
